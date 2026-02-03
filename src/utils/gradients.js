// Gradient Presets for the application
export const GRADIENT_PRESETS = [
    ['#1565c0', '#0e1844', '#000020'], // Original Blue
    ['#311b92', '#512da8', '#673ab7'], // Deep Purple
    ['#b71c1c', '#880e4f', '#4a148c'], // Intense Red-Purple
    ['#1a237e', '#283593', '#3949ab'], // Indigo
    ['#004d40', '#00695c', '#00897b'], // Teal
    ['#000000', '#212121', '#424242'], // Charcoal
    ['#ff6f00', '#ff8f00', '#ffb300'], // Amber (Dark Mode Friendly)
    ['#4a148c', '#880e4f', '#ad1457'], // Plum
    ['#263238', '#37474f', '#455a64'], // Blue Grey
];

export const getRandomGradient = () => {
    const randomIndex = Math.floor(Math.random() * GRADIENT_PRESETS.length);
    return GRADIENT_PRESETS[randomIndex];
};
