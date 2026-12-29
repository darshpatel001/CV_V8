---
id: "blog-test"
title: "Test"
slug: "test"
type: "blog"
category: "Embedded Firmware"
date: "2026-12-23"
updated: "2026-12-23"
excerpt: ""
cover: ""
tags:
status: "published"
featured: false
---

# Embedded Systems Engineering: A Complete Markdown Demo

This article is a **feature showcase** for the CV_V8 blog. It tests
common Markdown elements and technical content so you can verify how the
blog renderer handles a complete engineering article.

> **Demo note:** The values, measurements, and diagrams below are
> illustrative. They are not benchmark results or hardware
> specifications.

## 1. Introduction

An embedded system combines hardware and software to perform a dedicated
function. A typical design includes:

-   A microcontroller or digital signal processor.
-   Sensors and signal-conditioning circuits.
-   Actuators and power stages.
-   Firmware, communication protocols, and diagnostics.
-   A power supply and protection circuitry.

A good technical blog should present these topics clearly on desktop,
tablet, and mobile screens.

## 2. Text formatting

This paragraph checks **bold text**, *italic text*, ~~deleted text~~,
and `inline code`. You can also use [a normal
hyperlink](https://www.st.com/) and an automatic email link such as
<support@example.com>.

### Nested lists

1.  Hardware
    -   MCU / DSP
    -   Clock and reset
    -   Power supply
2.  Firmware
    -   Drivers
    -   Middleware
    -   Application
3.  Validation
    -   Unit tests
    -   Hardware tests
    -   System tests

### Task checklist

-   [x] Define system requirements
-   [x] Select the controller
-   [ ] Validate the prototype
-   [ ] Complete production testing

## 3. Images

### Remote image

The following image uses a public image URL. The blog renderer should
display it responsively and preserve its aspect ratio.

![Illustrative electronics development
workbench](https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80)

*Figure 1 --- Illustrative electronics development workbench.*

### Image with a link

[Open the STM32 website](https://www.st.com/content/st_com/en.html)

### Local image example

If your blog supports repository-relative images, place an image in the
repository and reference it like this:

## STM32 Development Board

![STM32 Development Board](https://darshpatel001.github.io/CV_V8/assets/blog/images/stm32-development-board.jpg)

*Figure 1 — STM32 development board.*

## 4. Tables

### Example: hardware comparison

  Component     Example part         Main purpose               Interface
  ------------- -------------------- -------------------------- ----------------------
  MCU           STM32F103            Control and processing     GPIO, UART, SPI, I²C
  DSP           TMS320F28377D        Real-time control          ADC, PWM, SPI
  Sensor        Temperature sensor   Measurement                I²C / analog
  Transceiver   RS-485               Industrial communication   UART
  Memory        External Flash       Data storage               SPI / QSPI

### Example: test results

  Test                       Target   Measured (demo) Status
  --------------------- ----------- ----------------- --------
  Control-loop period       1.00 ms           0.98 ms Pass
  UART baud rate             115200            115200 Pass
  ADC reference              3.30 V            3.28 V Pass
  Startup time            \< 500 ms            420 ms Pass

*These are fictional demo values, provided only to test table
formatting.*

## 5. Graphs and charts

### 5.1 Mermaid flowchart

If Mermaid is enabled in your blog renderer, this should appear as a
flowchart. Otherwise, the fenced code should remain readable.

``` mermaid
flowchart TD
    A[Power On] --> B[System Initialization]
    B --> C[Read Sensors]
    C --> D{Values Valid?}
    D -- No --> E[Set Fault Flag]
    E --> C
    D -- Yes --> F[Run Control Algorithm]
    F --> G[Update PWM]
    G --> H[Communication and Diagnostics]
    H --> C
```

### 5.2 Mermaid sequence diagram

``` mermaid
sequenceDiagram
    participant Sensor
    participant MCU
    participant Driver
    participant Motor
    Sensor->>MCU: Measurement
    MCU->>MCU: Calculate control output
    MCU->>Driver: PWM command
    Driver->>Motor: Apply power
    Motor-->>Sensor: Physical response
```

### 5.3 Mermaid pie chart

``` mermaid
pie showData
    title Illustrative firmware effort
    "Drivers" : 30
    "Application" : 35
    "Testing" : 20
    "Documentation" : 15
```

### 5.4 Mermaid XY chart

``` mermaid
xychart-beta
    title "Illustrative temperature response"
    x-axis "Time (s)" [0, 1, 2, 3, 4, 5]
    y-axis "Temperature (°C)" 20 --> 50
    line [25, 29, 34, 38, 41, 43]
```

## 6. Code blocks with syntax highlighting

### C --- register-level GPIO example

``` c
#include <stdint.h>

#define GPIOA_BASE   (0x40010800UL)
#define GPIOA_CRL    (*(volatile uint32_t *)(GPIOA_BASE + 0x00UL))
#define GPIOA_ODR    (*(volatile uint32_t *)(GPIOA_BASE + 0x0CUL))

static void gpio_pa0_output_init(void)
{
    /* Configure PA0 as a 2 MHz push-pull output. */
    GPIOA_CRL &= ~(0xFUL << 0);
    GPIOA_CRL |=  (0x2UL << 0);
}

int main(void)
{
    gpio_pa0_output_init();

    while (1)
    {
        GPIOA_ODR ^= (1UL << 0);
        for (volatile uint32_t delay = 0; delay < 100000UL; ++delay)
        {
            /* Demo delay only; use a hardware timer in production. */
        }
    }
}
```

### Python --- simple data plotting example

``` python
import matplotlib.pyplot as plt

time_s = [0, 1, 2, 3, 4, 5]
temperature_c = [25, 29, 34, 38, 41, 43]

plt.plot(time_s, temperature_c, marker="o")
plt.title("Illustrative temperature response")
plt.xlabel("Time (s)")
plt.ylabel("Temperature (°C)")
plt.grid(True)
plt.show()
```

### Bash --- build commands

``` bash
cmake -S . -B build
cmake --build build
ctest --test-dir build --output-on-failure
```

## 7. Mathematical expressions

Inline equation: (V = I `\times `{=tex}R)

Ohm's law:

\[ V = I R \]

A simple discrete-time first-order filter:

\[ y\[n\] = `\alpha `{=tex}x\[n\] + (1-`\alpha`{=tex})y\[n-1\] \]

For a sampling frequency (f_s), the sampling period is:

\[ T_s = `\frac{1}{f_s}`{=tex} \]

## 8. Blockquotes and callouts

> **Engineering note:** Keep interrupt service routines short. Move
> lengthy processing into a task or the main control loop where
> practical.

> **Warning:** Never connect a microcontroller pin directly to a
> high-voltage or high-current load. Use an appropriately rated driver,
> isolation, protection, and a validated PCB layout.

## 9. HTML details (optional renderer test)

Some Markdown engines allow a limited subset of HTML:

```{=html}
<details>
```
```{=html}
<summary>
```
Click to expand additional notes
```{=html}
</summary>
```
This is optional HTML content. If the blog sanitizes HTML, it may hide
or display this block as plain text. The rest of the article should
still render correctly.

```{=html}
</details>
```
## 10. Footnotes

A real-time system must satisfy timing constraints, not merely produce
correct outputs.[^1]

## 11. Horizontal rule

The following horizontal rule separates the main article from its
conclusion.

------------------------------------------------------------------------

## 12. Conclusion

This demo article checks:

-   Front matter metadata.
-   Headings and paragraph spacing.
-   Bold, italic, inline code, links, and blockquotes.
-   Ordered, unordered, and task lists.
-   Remote and local images.
-   Tables.
-   Mermaid flowcharts, sequence diagrams, pie charts, and XY charts.
-   C, Python, and shell code highlighting.
-   Mathematical notation.
-   Optional HTML and footnotes.

If any section appears as raw Markdown instead of rendered content, that
identifies a feature the current blog renderer may not support yet.

[^1]: This is a demo footnote to test whether the Markdown renderer
    supports footnotes.
