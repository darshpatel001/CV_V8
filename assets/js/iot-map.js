(() => {
  'use strict';
  const details = {
    mcu: { title: 'MCU / DSP', text: 'Microcontroller and DSP firmware, peripheral interfaces and hardware-level integration.' },
    industrial: { title: 'Industrial networks', text: 'Serial and industrial communication topics represented in the portfolio: UART, SPI, I²C, RS485, CAN and Modbus.' },
    iot: { title: 'IoT integration', text: 'ESP32-based connected-device work, Wi-Fi connectivity and Firebase-based home automation.' },
    hmi: { title: 'HMI / OTA', text: 'Display and remote firmware-update work involving ESP32-S3, ILI9341, RS485 and TI C2000 study.' }
  };
  const nodes = [...document.querySelectorAll('.iot-node[data-system]')];
  const title = document.getElementById('iotDetailTitle');
  const text = document.getElementById('iotDetailText');
  if (!nodes.length || !title || !text) return;
  function select(node) {
    const item = details[node.dataset.system];
    if (!item) return;
    nodes.forEach(n => {
      const active = n === node;
      n.classList.toggle('is-active', active);
      n.setAttribute('aria-pressed', String(active));
    });
    title.textContent = item.title;
    text.textContent = item.text;
    document.querySelectorAll('.iot-wire').forEach(wire => wire.classList.remove('is-highlighted'));
    const wireMap = { mcu: '.wire-a', industrial: '.wire-b', iot: '.wire-c', hmi: '.wire-d' };
    document.querySelector(wireMap[node.dataset.system])?.classList.add('is-highlighted');
  }
  nodes.forEach(node => {
    node.addEventListener('click', () => select(node));
    node.addEventListener('focus', () => select(node));
  });
})();
