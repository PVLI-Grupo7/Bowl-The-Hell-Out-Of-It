export default[
    {lives : 3, obstacles : 0, score : 10},
    {lives : 3, obstacles : 1, score : 30},
    {lives : 3, obstacles : 2, score : 40},
    {lives : 3, obstacles : 2, score : 40},
    {lives : 3, obstacles : 2, score : 40},
    {fases: [{ score: 3, lives: 4, pista : "normal" },
             { score: 4, lives: 4, pista : "serpiente" }, 
             { score: 50, lives: 4, pista : "estrella" }]}
]


export const Pistas = {
    // La pista de siempre
    normal: (ancho, alto) => [
        { x1: 0,  y1: 300, x2: ancho, y2: 300 },   // arriba
        { x1: 0,  y1: 580, x2: ancho, y2: 580 },   // abajo
        { x1: 20, y1: 300, x2: 20,    y2: 580 }    // izquierda
    ],

    // Pendientes de diseñar
    serpiente: (ancho, alto) => [    
        { x1: 20, y1: 350, x2: 20, y2: 530 },

        // Pared superior del pasillo
        { x1: 20,  y1: 350, x2: 150,   y2: 350 },
        { x1: 150, y1: 350, x2: 260,   y2: 310 },
        { x1: 260, y1: 310, x2: 360,   y2: 390 },
        { x1: 360, y1: 390, x2: 460,   y2: 310 },
        { x1: 460, y1: 310, x2: 560,   y2: 350 },
        { x1: 560, y1: 350, x2: 620,   y2: 300 },   
        { x1: 620, y1: 300, x2: ancho, y2: 300 },

        // Pared inferior del pasillo
        { x1: 20,  y1: 530, x2: 150,   y2: 530 },
        { x1: 150, y1: 530, x2: 260,   y2: 490 },
        { x1: 260, y1: 490, x2: 360,   y2: 570 },
        { x1: 360, y1: 570, x2: 460,   y2: 490 },
        { x1: 460, y1: 490, x2: 560,   y2: 530 },
        { x1: 560, y1: 530, x2: 620,   y2: 580 },   
        { x1: 620, y1: 580, x2: ancho, y2: 580 }
    ],
    estrella:  (ancho, alto) => []
};