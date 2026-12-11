// Where Gargantua is on screen, in CSS pixels. Background.jsx writes it every
// time it paints the black hole; Flint reads it to orbit (and fall into) it.
// `visible` is false on phones and whenever the content column leaves no room.
export const gargantua = { x: 0, y: 0, r: 0, visible: false }
