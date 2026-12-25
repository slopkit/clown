# vk-stat

data-display · `packages/components/data-display/vk-stat.js`

KPI metric with optional trend and icon.

## attrs
title: string
value: string
description: string
trend: string — e.g. +12.5% or -0.4%
variant: outlined|elevated
icon: string

## slots
icon — Leading icon or avatar

## example

<vk-stat title="Revenue" value="$48.2k" trend="+12.5%" description="vs last month"> <vk-icon slot="icon" name="dollar" size="20"></vk-icon> </vk-stat>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
