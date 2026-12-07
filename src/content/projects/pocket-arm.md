---
title: 'Pocket Arm'
summary: 'A two-joint desk arm small enough to fit in a lunchbox, built to test inverse kinematics on real hardware.'
startDate: 'Sep 01 2026'
status: active
stack: ['RP2040', 'MicroPython', 'MG90S servos', 'PLA']
posts: []
featured: true
placeholder: true
---

Pocket Arm is a planar two-link arm with 90 mm and 72 mm links, driven by two micro servos and an RP2040. Its job is to turn the inverse kinematics derivation into something that can draw on a whiteboard.

## Goals

- Reach any point in a 120 mm × 80 mm rectangle without passing through a singularity.
- Trace a heart curve at a steady 20 mm/s.
- Stay under 300 mA from a USB-C supply when idle.

## Status

The kinematics are verified in simulation and on the bench. Next up is trajectory timing: right now the servos move as fast as they can between waypoints, which makes curves look like polygons.
