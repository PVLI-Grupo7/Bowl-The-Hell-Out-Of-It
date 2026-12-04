export default[
    {lives : 3, obstacles : 0, score : 10},
    {lives : 3, obstacles : 1, score : 30},
    {lives : 3, obstacles : 2, score : 40},
    {lives : 3, obstacles : 2, score : 40},
    {lives : 3, obstacles : 2, score : 40},
    {fases: [{ score: 3, lives: 4 },{ score: 4, lives: 4 }, { score: 50, lives: 4 }]}
]


export const Pistas = {
    // La pista de siempre
    normal: (ancho, alto) => [
        { x: ancho / 2, y: 300, w: ancho, h: 30 },   // arriba
        { x: ancho / 2, y: 580, w: ancho, h: 30 },   // abajo
        { x: 20,        y: 440, w: 30,    h: alto / 2 } // izquierda
    ],

    // Pendientes de diseñar
    serpiente: (ancho, alto) => [],
    estrella:  (ancho, alto) => [],
    larga:     (ancho, alto) => []
};