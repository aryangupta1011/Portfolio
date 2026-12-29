> Archived planning notes from before the case studies were published. The checkboxes record the original plan.

# Portfolio project checklist

Each page already has a résumé-based draft and an animated illustration. Use these suggestions to expand one case study at a time. Check off an item when it’s on the page. Skip anything that doesn’t apply.

Keep the homepage cards compact, with a project-specific animation and a short summary. Put photos, videos and technical detail on the individual pages.

## [Flight Telemetry Bridge](../projects/01.html)

The draft covers COBS framing, buffering and two-way traffic.

- [ ] Add a labeled hardware photo and diagram showing the Teensy, ESP32 and ground station. Label UART and Wi-Fi connections.
- [ ] Walk through one telemetry packet and one return command using a short demo or annotated serial log.
- [ ] Explain how you chose the per-loop byte limit. Include a test of command responsiveness during sustained telemetry if available.

## [Telco Order Tower](../projects/02.html)

The draft covers routing, customer approval and synthetic testing.

- [ ] Diagram the coordinator and specialist roles, identifying the pieces you built.
- [ ] Follow one fictional order from customer report through diagnosis, approval and resolution. Include a screenshot or recording of the approval step.
- [ ] Describe one routing or provider failure you tested, the expected behavior and what actually happened. Use only approved material and synthetic data.

## [FPGA ADC Peripheral](../projects/03.html)

The draft covers the processor interface, conversion timing and bus contention.

- [ ] Add a board photo and a diagram of the CPU, peripheral and ADC.
- [ ] Annotate a simulation or logic analyzer capture showing the 100-cycle wait and when the result becomes available.
- [ ] Pair a short assembly read example with the relevant VHDL. Show how a known input becomes a 12-bit sample in a 16-bit word.

## [Adaptive Desk Lamp](../projects/04.html)

The draft covers sensor inputs and LED brightness control.

- [ ] Show the finished lamp and a labeled close-up of the wiring and sensor placement.
- [ ] Record two short tests. Change room lighting while holding distance fixed, then change distance under steady lighting.
- [ ] Explain how calibration works and how readings map to PWM. Include one real example and distinguish your work from your teammates’ contributions.

## [RISC-V Image Processor](../projects/05.html)

The draft covers contour tracing, bounding boxes and assembly optimization.

- [ ] Show the same input image, traced outline and final bounding box side by side.
- [ ] Compare a short C loop with its RV32I equivalent. Explain one register or memory-access decision.
- [ ] Show a tricky test image and its expected output. If you have measurements, compare cycles or instruction counts before and after optimization on the same input.

## [Jobseeker](../projects/06.html)

The draft covers profiles, messaging, email alerts and teamwork.

- [ ] Show candidate and recruiter views with fictional profiles.
- [ ] Demonstrate a recruiter sending a message, the candidate receiving an email and the conversation continuing in the app.
- [ ] Trace that interaction through Django and PostgreSQL. Explain one implementation challenge, what you owned and how the team tested it.

## Before publishing each page

- [ ] Verify the timeline, role, technology stack and results. Use measured numbers only when you can explain how they were collected.
- [ ] Add a short reflection on what you learned and what you would change.
- [ ] Link any public code, demo or documentation. Check sharing permissions for team, coursework and employer materials before committing to this public repo.
- [ ] Store media under `projects/`, add captions and alt text, and check the page on a phone.
