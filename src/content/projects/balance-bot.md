---
title: 'Screw Machine'
summary: 'Mechatronic and Vision system that checks the threads of screws for faults using PatchCore'
startDate: 'May 03 2026'
status: shelved
stack: ['Arduino Mega', 'Strain Gauge', 'Python', 'ML']
posts: []
placeholder: true
---

An inverted pendulum on wheels. The tilt angle comes from a complementary filter fusing the gyro and accelerometer, and a cascaded PID loop keeps it upright.

## Why it's shelved

It balances for about forty seconds before the gear backlash lets it drift into a slow oscillation. Fixing that properly needs wheel encoders and an outer position loop, which means a new chassis. Parked until the parts arrive.

The governing linearised dynamics, for reference:

$$
\ddot{\phi} = \frac{g}{\ell}\,\phi - \frac{1}{\ell}\,\ddot{x}.
$$
