import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, Text } from 'react-native';
import Svg, {
  Path,
  Circle,
  Defs,
  RadialGradient,
  LinearGradient,
  Stop,
  G,
  Line,
} from 'react-native-svg';
export const C = {
  bg: '#060d19',
  surface: '#0d192b',
  stroke: '#233349',
  cyan: '#65ebf9',
  violet: '#bea6ff',
  ink: '#f2f7ff',
  muted: '#9badc7',
  red: '#ff9d96',
  mint: '#73efc0',
};
const paths = {
  home: 'M3 20V10L12 3l9 7v10h-6v-7H9v7Z',
  settings: 'M4 6h6m4 0h6M4 12h1m4 0h11M4 18h10m4 0h2M10 4v4h4V4zM5 10v4h4v-4zM14 16v4h4v-4z',
  list: 'M3 6l2 2 3-4M11 6h10M3 13l2 2 3-4m3 2h10M3 20h5m3 0h10',
  auto: 'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8zM4 2v4M2 4h4',
  persistent: 'M9.6 8.8C4 3.4-1.8 13.4 4.5 16.2c6.6 3 9.4-12 15-8.7 5.7 3.4.9 12.2-4.7 7.8L9.6 8.8z',
  back: 'M19 12H5m6-6-6 6 6 6',
  send: 'M12 20V4m-7 7 7-7 7 7',
  plus: 'M12 4v16M4 12h16',
  close: 'M5 5l14 14M5 19 19 5',
  right: 'M9 5l7 7-7 7',
  chat: 'M21 12a9 9 0 0 1-9 9c-2 0-3.5-.5-5-1.4L3 21l1.4-4A9 9 0 1 1 21 12ZM8 12h.1M12 12h.1M16 12h.1',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  arrow: 'M6 18 18 6M7 6h11v11',
  pause: 'M8 5v14M16 5v14',
  play: 'M6 3l14 9-14 9z',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  speak: 'M4 9h4l5-5v16l-5-5H4zM16 8q4 4 0 8m3-11q6 7 0 14',
  check: 'M4 12l5 5L20 6',
  up: 'M12 20V4m-6 6 6-6 6 6',
  copy: 'M9 9h11v12H9zM5 15H3V3h11v2',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  edit: 'M16 4l4 4M4 20l5-1L21 7l-4-4L5 15z',
};
export function I({ name, color = C.ink, size = 21 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export const mono = Platform.select({ ios: 'Menlo', android: 'monospace', web: 'monospace' });
export function Brand() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Svg width={31} height={31} viewBox="0 0 32 32" fill="none" stroke={C.cyan}>
        <Circle r={14} cx={16} cy={16} strokeWidth={2} strokeDasharray="20 2" />
        <Path d="M12 10h8v8a4 4 0 0 1-8 0" strokeLinecap="round" strokeWidth={2.7} />
      </Svg>
      <Text style={{ fontSize: 15, fontWeight: '800', letterSpacing: 3.4, color: C.ink }}>JARVIS</Text>
    </View>
  );
}
const pt = (i, r) => [150 + r * Math.cos((Math.PI * i) / 90), 150 + r * Math.sin((Math.PI * i) / 90)];
const marcas = Array.from({ length: 180 }, (_, i) => {
  let a = pt(i, i % 5 ? 119 : 115),
    b = pt(i, 122);
  return (
    <Line
      key={i}
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={i % 5 ? '#397497' : '#66f4fa'}
      strokeWidth={i % 5 ? 1 : 1.6}
    />
  );
});
const linhas = Array.from({ length: 27 }, (_, j) => {
  let p = '';
  for (let i = 0; i <= 100; i++) {
    let t = i / 100;
    let h =
      150 +
      (j - 13) * 1.8 +
      Math.sin(t * Math.PI) * (22 * Math.sin(t * 7 + j * 0.103) + 12 * Math.cos(t * 6 - j * 0.16));
    p += (i ? 'L' : 'M') + (61 + t * 178).toFixed(1) + ' ' + h.toFixed(2);
  }
  return (
    <Path
      key={j}
      d={p}
      fill="none"
      stroke="url(#wave)"
      opacity={0.38 + 0.45 * Math.sin((j / 26) * Math.PI)}
      strokeWidth={0.95}
    />
  );
});
export function Orb({ size = 260, active = false }) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: active ? 6200 : 58000,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    loop.start();
    return () => {
      loop.stop();
      spin.setValue(0);
    };
  }, [active]);
  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }} accessible={false}>
      <Svg height={size} width={size} viewBox="0 0 300 300">
        <Defs>
          <RadialGradient id="halo">
            <Stop stopColor="#0d3750" />
            <Stop offset=".57" stopColor="#09334b" />
            <Stop offset=".7" stopColor="#084064" stopOpacity={0.8} />
            <Stop offset="1" stopColor="#042353" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="lens" cx="43%" cy="52%" r="62%">
            <Stop stopColor="#116881" />
            <Stop offset=".43" stopColor="#0b304a" />
            <Stop offset=".8" stopColor="#071627" />
            <Stop offset="1" stopColor="#237f94" />
          </RadialGradient>
          <LinearGradient id="wave">
            <Stop stopColor="#3189f6" stopOpacity={0} />
            <Stop offset=".25" stopColor="#32edff" />
            <Stop offset=".5" stopColor="#b3fffa" />
            <Stop offset=".8" stopColor="#897bff" />
            <Stop offset="1" stopColor="#8599fe" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Circle cx="150" cy="150" r="150" fill="url(#halo)" />
        <Circle cx="150" cy="150" r="84" fill="url(#lens)" stroke="#519abd" strokeWidth=".8" />
        <Circle
          cx="150"
          cy="150"
          r="79"
          fill="none"
          stroke="#54def1"
          strokeDasharray="1 4"
          opacity=".42"
        />
        {linhas}
        <G fill="none" stroke="#6ae2fc">
          <Circle cx="150" cy="150" r="92" strokeWidth={0.7} opacity=".55" />
          <Circle cx="150" cy="150" r="95" strokeDasharray="1 3" strokeWidth={2} opacity=".6" />
          <Circle cx="150" cy="150" r="130" strokeWidth={0.65} opacity=".4" />
        </G>
      </Svg>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [
              { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
            ],
          },
        ]}
      >
        <Svg height={size} width={size} viewBox="0 0 300 300" fill="none">
          {marcas}
          <G rotation={-35} origin="150 150">
            <Circle cx="150" cy="150" r="104" stroke="#1a4767" strokeWidth="5" />
            <Circle
              cx="150"
              cy="150"
              r="104"
              stroke={active ? C.violet : C.cyan}
              strokeWidth="4.5"
              strokeDasharray="73 12 8 6 46 72.82"
            />
            <Circle
              cx="150"
              cy="150"
              r="111"
              stroke="#88dff4"
              opacity=".6"
              strokeDasharray="35 65 18 114.48"
            />
            <Circle
              cx="150"
              cy="150"
              r="130"
              stroke="#65d7fc"
              strokeWidth="2"
              strokeDasharray="22 182.2"
            />
            <Circle cx="280" cy="150" r="3" fill="#beffff" />
            <Circle cx="20" cy="150" r="3" fill="#beffff" />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
}
