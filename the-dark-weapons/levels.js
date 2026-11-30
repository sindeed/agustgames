"use strict";

const WEAPONS = {
  sidearm: { name: "Enhandspistol", capacity: 10, reloads: 5, delay: 0.30, spread: 0.022, range: 24 },
  rapid: { name: "Snabb tvåhandspistol", capacity: 40, reloads: 20, delay: 0.11, spread: 0.049, range: 22 },
  scope: { name: "Tvåhandspistol med sikte", capacity: 8, reloads: 4, delay: 0.65, spread: 0.009, range: 33 }
};

function makeLayout() {
  const edges = [];
  function segment(x1, y1, x2, y2, kind = "wall", name = "") {
    if (x1 !== x2 || y1 !== y2) edges.push({ x1, y1, x2, y2, kind, name });
  }
  function line(fixed, start, end, openings, vertical) {
    const add = (a, b, kind, name) => vertical
      ? segment(fixed, a, fixed, b, kind, name)
      : segment(a, fixed, b, fixed, kind, name);
    let at = start;
    for (const [from, to, kind = "door", name = ""] of openings) {
      add(at, from);
      if (kind !== "gap") add(from, to, kind, name);
      at = to;
    }
    add(at, end);
  }
  return {
    edges,
    h: (y, from, to, openings = []) => line(y, from, to, openings, false),
    v: (x, from, to, openings = []) => line(x, from, to, openings, true)
  };
}

function missionOne() {
  const { edges, h, v } = makeLayout();
  // House, courtyard, and the continuous walk around the outside of its upper corner.
  h(0, 0, 19, [[15, 16.4, "gap"]]);
  v(0, 0, 30);
  v(19, 0, 30, [[2.6, 3.9, "gap"]]);
  h(30, 0, 19, [[16.1, 18.2, "exit"]]);
  h(-2.2, 15, 21.3);
  v(15, -2.2, 0);
  v(21.3, -2.2, 3.9);
  h(3.9, 19, 21.3);

  h(3.7, 0, 16, [[12.2, 13.9]]);
  v(16, 0, 12.1, [[3.8, 6.15, "gap"]]);
  h(8.9, 0, 19, [[7.2, 9.5], [16, 19]]);
  h(12.1, 0, 19, [[7.4, 9.65], [12.9, 15.9]]);
  h(16, 0, 19, [[16, 19]]);
  h(20, 2.8, 19);
  h(23, 0, 19, [[15.8, 19]]);

  return {
    label: "Uppdrag 1",
    name: "Fly från huset",
    objective: "Ta dig förbi vakterna och ut genom gårdens port.",
    zones: [[0, 0, 19, 30], [15, -2.2, 21.3, 0], [19, 0, 21.3, 3.9]],
    outside: [0, 23, 19, 30],
    edges,
    starts: [{ x: 1.25, y: 1.35, angle: 0 }],
    guards: [[10.8, 1.05], [17.6, 1.3], [3, 4.65], [1.35, 6.4], [3.15, 8],
      [8.9, 9.65], [13.3, 12.85], [3.1, 14.25], [9.7, 16.85], [9.9, 19.05],
      [1.35, 27.8], [5.15, 28.1], [9.3, 28], [13.25, 28.05], [16.9, 27.95]]
  };
}

function missionTwo() {
  const { edges, h, v } = makeLayout();
  h(0, 0, 16);
  v(0, 0, 16);
  v(16, 0, 6.4);
  h(6.4, 16, 20.6);
  v(20.6, 6.4, 16, [[11, 12.9, "exit"]]);
  h(16, 14, 20.6);
  h(16, 0, 1);
  v(1, 16, 22);
  v(14, 16, 22);
  h(22, 1, 14);

  h(3.6, 0, 16, [[13.4, 16]]);
  h(7.25, 3, 16);
  v(3, 7.25, 16);
  v(6, 7.25, 16);
  v(8.45, 7.25, 16, [[7.25, 9.25], [10.1, 12.55]]);
  h(9.25, 8.45, 20.6, [[16.8, 20.6, "glass"]]);
  h(16, 1, 14, [[1, 3], [6.05, 8.45]]);
  h(19.05, 1, 14, [[11, 14, "gate", "button-gate"]]);

  return {
    label: "Uppdrag 2",
    name: "Den låsta porten",
    objective: "Samarbeta. Använd knappen för att öppna porten och hitta utgången.",
    zones: [[0, 0, 16, 16], [16, 6.4, 20.6, 16], [1, 16, 14, 22]],
    edges,
    button: { x: 12.8, y: 0.05, opens: "button-gate" },
    starts: [{ x: 2.35, y: 20.5, angle: -0.22 }, { x: 1.24, y: 1.35, angle: 0 }],
    guards: [[2.2, 4.95], [6.25, 4.5], [6.45, 6.65], [1.3, 9.05], [2.4, 9],
      [6.8, 9.7], [8, 9.65], [14.2, 10.85], [16.05, 10.3], [18.7, 9.85],
      [16.25, 12.4], [18.55, 12.2], [14.25, 13.7], [16.5, 14.5], [18.85, 14.55],
      [1.8, 16.7], [7.6, 16.7], [8.9, 20.35]]
  };
}

const MISSIONS = [missionOne(), missionTwo()];
