import math
import torch
import torch.nn as nn
from torch.nn.utils import weight_norm

class Chomp1d(nn.Module):
    """
    Chomp trims trailing padding elements to enforce strict causality in Conv1d.
    No future leakage occurs in temporal sequences.
    """
    def __init__(self, chomp_size):
        super().__init__()
        self.chomp_size = chomp_size

    def forward(self, x):
        return x[:, :, :-self.chomp_size].contiguous()

class TemporalBlock(nn.Module):
    """
    Residual Block with Dilated Causal 1D Convolutions, Weight Normalization,
    ReLU activations, and Dropout.
    """
    def __init__(self, n_inputs, n_outputs, kernel_size, stride, dilation, padding, dropout=0.2):
        super().__init__()
        self.conv1 = weight_norm(nn.Conv1d(n_inputs, n_outputs, kernel_size,
                                           stride=stride, padding=padding, dilation=dilation))
        self.chomp1 = Chomp1d(padding)
        self.relu1 = nn.ReLU()
        self.dropout1 = nn.Dropout(dropout)

        self.conv2 = weight_norm(nn.Conv1d(n_outputs, n_outputs, kernel_size,
                                           stride=stride, padding=padding, dilation=dilation))
        self.chomp2 = Chomp1d(padding)
        self.relu2 = nn.ReLU()
        self.dropout2 = nn.Dropout(dropout)

        self.net = nn.Sequential(
            self.conv1, self.chomp1, self.relu1, self.dropout1,
            self.conv2, self.chomp2, self.relu2, self.dropout2
        )
        self.downsample = nn.Conv1d(n_inputs, n_outputs, 1) if n_inputs != n_outputs else None
        self.relu = nn.ReLU()
        self.init_weights()

    def init_weights(self):
        self.conv1.weight.data.normal_(0, 0.01)
        self.conv2.weight.data.normal_(0, 0.01)
        if self.downsample is not None:
            self.downsample.weight.data.normal_(0, 0.01)

    def forward(self, x):
        out = self.net(x)
        res = x if self.downsample is None else self.downsample(x)
        return self.relu(out + res)

class TemporalConvNet(nn.Module):
    """
    TCN backbone consisting of stacked dilated causal blocks.
    Input shape: (batch_size, num_features, seq_len)
    """
    def __init__(self, num_inputs, num_channels, kernel_size=2, dropout=0.2):
        super().__init__()
        layers = []
        num_levels = len(num_channels)
        for i in range(num_levels):
            dilation_size = 2 ** i
            in_channels = num_inputs if i == 0 else num_channels[i-1]
            out_channels = num_channels[i]
            layers.append(
                TemporalBlock(
                    in_channels, out_channels, kernel_size, stride=1,
                    dilation=dilation_size, padding=(kernel_size - 1) * dilation_size,
                    dropout=dropout
                )
            )
        self.network = nn.Sequential(*layers)

    def forward(self, x):
        return self.network(x)

class AerisTCNForecaster(nn.Module):
    """
    Full TCN Architecture for Hourly Air Quality Forecasting.
    Consumes sequence of shape (B, seq_len, num_features), converts to (B, num_features, seq_len),
    and predicts next-hour target pollutant (e.g. PM2.5 or multi-pollutant).
    """
    def __init__(self, num_features=157, num_channels=[64, 64, 32], kernel_size=3, dropout=0.2, output_dim=1):
        super().__init__()
        self.tcn = TemporalConvNet(num_features, num_channels, kernel_size=kernel_size, dropout=dropout)
        self.fc = nn.Sequential(
            nn.Linear(num_channels[-1], 32),
            nn.ReLU(),
            nn.Linear(32, output_dim)
        )

    def forward(self, x):
        # x is (batch, seq_len, features) -> transpose to (batch, features, seq_len)
        x = x.transpose(1, 2)
        y = self.tcn(x)
        # Take the final temporal step output
        last_step = y[:, :, -1]
        out = self.fc(last_step)
        return out

class AerisBNNUncertainty(nn.Module):
    """
    Bayesian Neural Network / Monte Carlo Dropout Network for Predictive Epistemic & Aleatoric Uncertainty.
    Produces predicted mean and heteroscedastic log-variance, with active dropout at inference time.
    """
    def __init__(self, input_dim=157, hidden_dim=64, dropout_rate=0.25):
        super().__init__()
        self.fc1 = nn.Linear(input_dim, hidden_dim)
        self.relu1 = nn.ReLU()
        self.drop1 = nn.Dropout(dropout_rate)

        self.fc2 = nn.Linear(hidden_dim, hidden_dim // 2)
        self.relu2 = nn.ReLU()
        self.drop2 = nn.Dropout(dropout_rate)

        # Output: mean prediction and log variance (heteroscedastic uncertainty)
        self.fc_mean = nn.Linear(hidden_dim // 2, 1)
        self.fc_logvar = nn.Linear(hidden_dim // 2, 1)

    def forward(self, x):
        # x shape: (B, input_dim) - e.g. pooled TCN representation or latest observation features
        h = self.drop1(self.relu1(self.fc1(x)))
        h = self.drop2(self.relu2(self.fc2(h)))
        mean = self.fc_mean(h)
        logvar = self.fc_logvar(h)
        return mean, logvar

    def predict_with_uncertainty(self, x, n_samples=30):
        """
        Runs Monte Carlo Dropout passes to compute Epistemic (model) and Aleatoric (data) uncertainty.
        """
        self.train() # Keep dropout active for MC sampling
        means = []
        variances = []

        with torch.no_grad():
            for _ in range(n_samples):
                mu, logvar = self.forward(x)
                var = torch.exp(logvar).clamp(min=1e-4, max=1e4)
                means.append(mu.cpu().numpy())
                variances.append(var.cpu().numpy())

        import numpy as np
        means = np.stack(means, axis=0) # (samples, batch, 1)
        variances = np.stack(variances, axis=0)

        # Epistemic variance is variance of sampled means
        epistemic_var = np.var(means, axis=0)
        # Aleatoric variance is mean of predicted heteroscedastic variances
        aleatoric_var = np.mean(variances, axis=0)
        # Total variance
        total_var = epistemic_var + aleatoric_var
        total_std = np.sqrt(total_var)

        overall_mean = np.mean(means, axis=0)

        return overall_mean, total_std, np.sqrt(epistemic_var), np.sqrt(aleatoric_var)
