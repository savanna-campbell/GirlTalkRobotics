---
title: 'Sixteen-channel servo board'
summary: 'A two-layer PCB that breaks out a PCA9685 to sixteen servo headers with a separate, well-decoupled power rail.'
startDate: 'Jul 10 2026'
status: complete
stack: ['KiCad', 'PCA9685', 'I²C', '2-layer PCB']
posts: []
placeholder: true
---

A small carrier board for the PCA9685 PWM controller with sixteen 3-pin servo headers, a screw terminal for servo power, reverse-polarity protection, and a 1000 µF bulk capacitor sized from the power budget in the build log.

## What changed from rev A

- Wider servo power pours (2 mm traces to the header rows).
- Logic and servo grounds now meet at a single point near the terminal block.
- Address jumpers moved to the top side so they can be set without desoldering.
