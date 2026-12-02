#!/usr/bin/env python3
"""Generate original, copyright-free SFX with numpy -> public/sfx/*.wav (44.1kHz mono)."""
import numpy as np, wave, os
SR = 44100; rs = np.random.RandomState(3)
os.makedirs('public/sfx', exist_ok=True)
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    w = wave.open(f'public/sfx/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
t = lambda d: np.arange(int(SR * d)) / SR
def env(x, a=0.005, d=3.0): return x * np.minimum(1, np.arange(len(x)) / (a * SR)) * np.exp(-np.arange(len(x)) / SR * d)
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
# thump / engine kick: 3 low thumps, each with noisy sputter
def thump(d=0.28, f0=70):
    tt = t(d); return env(np.sin(2 * np.pi * (f0 + 40 * np.exp(-tt * 30)) * tt) + 0.25 * lp(rs.randn(len(tt)), 20), 0.002, 14)
k = np.zeros(int(SR * 2.2))
for i, st in enumerate([0.0, 0.6, 1.2]):
    th = thump(); s = int(st * SR); k[s:s + len(th)] += th
sp = env(lp(rs.randn(int(SR * 0.5)), 6) * (1 + np.sin(np.arange(int(SR * 0.5)) / 300)), 0.01, 5) * 0.35; k[int(1.75 * SR):int(1.75 * SR) + len(sp)] += sp[:len(k) - int(1.75 * SR)]
save('kick3', k)
tt = t(1.6); save('hit', env(np.sin(2 * np.pi * (48 + 60 * np.exp(-tt * 9)) * tt) + 0.3 * lp(rs.randn(len(tt)), 40), 0.002, 3.2))
tt = t(0.9); sw = lp(rs.randn(len(tt)), 12) * np.sin(np.pi * tt / 0.9) ** 2; save('whoosh', sw * (0.4 + 0.6 * tt / 0.9))
tt = t(0.12); save('tick', env(np.sin(2 * np.pi * 1800 * tt) * 0.7 + rs.randn(len(tt)) * 0.3, 0.0005, 60))
tt = t(0.25); save('pop', env(np.sin(2 * np.pi * (500 + 700 * np.exp(-tt * 40)) * tt), 0.001, 22))
tt = t(1.4); save('clink', env(np.sin(2 * np.pi * 2480 * tt) + 0.6 * np.sin(2 * np.pi * 3710 * tt) + 0.3 * np.sin(2 * np.pi * 5320 * tt), 0.0005, 4.5))
tt = t(0.7); bz = np.sign(np.sin(2 * np.pi * 180 * tt)) * 0.6 * (np.sin(2 * np.pi * 12 * tt) > -0.2); save('buzz', env(bz, 0.002, 1.2))
tt = t(0.7); kn = np.zeros(len(tt))
for st in (0.0, 0.28):
    s = int(st * SR); q = t(0.18); kn[s:s + len(q)] += env(np.sin(2 * np.pi * 150 * q) + 0.4 * lp(rs.randn(len(q)), 8), 0.001, 24)
save('knock', kn)
tt = t(1.4); save('rustle', lp(rs.randn(len(tt)), 3) * (0.5 + 0.5 * np.abs(np.sin(tt * 40))) * np.exp(-tt * 1.3) * np.minimum(1, tt * 30))
tt = t(1.8); save('rattle', lp(rs.randn(len(tt)), 25) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * tt)) * np.sin(np.pi * tt / 1.8))
print(os.listdir('public/sfx'))
