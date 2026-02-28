# 🎲 D20 Simulator

A **React Native** D&D dice roller app with epic rolling animations, haptic feedback, and a clean fantasy-themed UI.

![D&D Dice Roller](https://img.shields.io/badge/D%26D-Dice%20Roller-purple?style=for-the-badge)
![React Native](https://img.shields.io/badge/React%20Native-Expo-blue?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge)

## ✨ Features

- **🎯 All Standard D&D Dice**: D4, D6, D8, D10, D12, D20
- **🎬 Epic Rolling Animations**: Spinning, bouncing, shaking animations that build anticipation
- **📳 Haptic Feedback**: Feel the dice roll with immersive vibrations
- **🌟 Critical Hit Effects**: Special golden glow for nat 20s
- **💀 Critical Fail Effects**: Red glow for nat 1s on D20
- **📜 Roll History**: Track your last 10 rolls
- **🎨 D&D-Themed UI**: Dark fantasy gradient background with glowing elements
- **👆 Touch Controls**: Tap the dice directly or use the roll button

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your mobile device (for testing)

### Installation

```bash
# Clone the repository
git clone https://github.com/RhysBGit/D20-simulator.git
cd D20-simulator

# Install dependencies
npm install

# Start the development server
npm start
```

### Running on Device

1. Install [Expo Go](https://expo.dev/client) on your iOS or Android device
2. Scan the QR code from the terminal with your camera
3. Roll some dice! 🎲

### Running on Simulator

```bash
# iOS Simulator (macOS only)
npm run ios

# Android Emulator
npm run android

# Web Browser
npm run web
```

## 🎮 How to Use

1. **Select a die** from the top row (D4, D6, D8, D10, D12, D20)
2. **Tap the dice** in the center OR hit the **ROLL!** button
3. **Watch the epic animation** as your dice tumbles
4. **Feel the haptic feedback** when the result lands
5. **Check for crits!** Nat 20s glow gold, nat 1s glow red

## 🛠️ Tech Stack

- **React Native** - Cross-platform mobile framework
- **Expo** - Development and build tooling
- **React Native Reanimated** - Smooth 60fps animations
- **Expo Haptics** - Native vibration feedback
- **Expo Linear Gradient** - Beautiful gradient backgrounds
- **TypeScript** - Type-safe development

## 📁 Project Structure

```
D20-simulator/
├── App.tsx              # Main app component with all logic
├── app.json             # Expo configuration
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
├── babel.config.js      # Babel config for Reanimated
└── assets/              # App icons and splash screen
```

## 🎨 Customization

### Adding More Dice

Edit the `DICE_TYPES` array in `App.tsx`:

```typescript
const DICE_TYPES = [
  { sides: 4, label: 'D4', color: '#e74c3c' },
  { sides: 6, label: 'D6', color: '#e67e22' },
  // Add more dice types here
  { sides: 100, label: 'D100', color: '#ff00ff' },
];
```

### Changing Colors

Modify the `COLORS` object in `App.tsx`:

```typescript
const COLORS = {
  background: ['#0f0c29', '#302b63', '#24243e'],
  primary: '#ffd700',
  // ... customize your theme
};
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Inspired by the tabletop RPG community
- Built with ❤️ for D&D players everywhere
- Thanks to the Expo and React Native communities

---

**May your rolls be ever in your favor! 🐉⚔️**
