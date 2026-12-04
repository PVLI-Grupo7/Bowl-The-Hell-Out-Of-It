const Levels = [
    // NIVEL 0
    {
        lives: 3,
        obstacles: 2,
        score: 10,
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [350, 430, 500, 480, 15] }
        ]
    },
    // NIVEL 1
    {
        lives: 3,
        obstacles: 3,
        score: 30,
        enemigos: [
            { tipo: "CuboLava", obstaculo: [380, 420] },
            { tipo: "DiabloMarchito", obstaculo: [480, 500] }
        ]
    },
    // NIVEL 2
    {
        lives: 3,
        obstacles: 4,
        score: 40,
        enemigos: [
            { tipo: "DiabloLaura", obstaculo: [400, 450] },
            { tipo: "CuboLava", obstaculo: [500, 520] }
        ]
    },
    // NIVEL 3
    {
        lives: 3,
        obstacles: 5,
        score: 40,
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [300, 400, 450, 520, 15] },
            { tipo: "DiabloMarchito", obstaculo: [380, 460] }
        ]
    },
    // NIVEL 4
    {
        lives: 3,
        obstacles: 7,
        score: 40,
        enemigos: [
            { tipo: "DiabloLaura", obstaculo: [340, 430] },
            { tipo: "DiabloMarchito", obstaculo: [430, 490] },
            { tipo: "CuboLava", obstaculo: [520, 440] }
        ]
    },
    // NIVEL 5 boss
    {
        fases: [
            { score: 3, lives: 4 },
            { score: 4, lives: 4 },
            { score: 50, lives: 4 }
        ],
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [300, 430, 500, 430, 15], pista : "normal" },
            { tipo: "DiabloLaura", obstaculo: [400, 460], pista : "serpiente" },
            { tipo: "CuboLava", obstaculo: [400, 520] }
        ]
    }
];

export default Levels;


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