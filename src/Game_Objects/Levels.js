const Levels = [
    // NIVEL 0 - Solo bolos
    {
        lives: 3,
        score: 8,
        monedas: 5,
        largo: 1000
    },
    // NIVEL 1 - Aparecen las rocas
    {
        lives: 4,
        score: 12,
        monedas: 6,
        largo: 1200,
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [650, 420, 650, 420, 18] }
        ]
    },
    // NIVEL 2 - Rocas + magma
    {
        lives: 4,
        score: 14,
        monedas: 6,
        largo: 1400,
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [450, 480, 900, 390, 16] },
            { tipo: "CuboLava", obstaculo: [700, 440] }
        ]
    },
    // NIVEL 3 - Aparece la arena de almas
    {
        lives: 6,
        score: 18,
        monedas: 7,
        largo: 1600,
        enemigos: [
            { tipo: "CuboLava", obstaculo: [600, 380] },
            { tipo: "DiabloMarchito", obstaculo: [900, 470] },
            { tipo: "DiablilloPetreo", obstaculo: [1100, 420, 1200, 510, 15] }
        ]
    },
    // NIVEL 4 - Mini jefe 2 fases 
    {
        fases: [
            { score: 7, lives: 3, pinsXPos: 650 },
            { score: 9, lives: 3, pinsXPos: 1450 }
        ],
        monedas: 8,
        largo: 1600,
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [380, 390, 450, 500, 15] },
            { tipo: "DiabloMarchito", obstaculo: [1180, 440] },
            { tipo: "DiablilloPetreo", obstaculo: [1100, 380, 1300, 500, 15] }
        ]
    },
    // NIVEL 5 - Aparece el vacio de aura y se juntan todos
    {
        lives: 6,
        score: 22,
        monedas: 8,
        largo: 1800,
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [500, 500, 1400, 400, 15] },
            { tipo: "DiabloLaura", obstaculo: [700, 440] },
            { tipo: "CuboLava", obstaculo: [1000, 380] },
            { tipo: "DiabloMarchito", obstaculo: [1250, 500] }
        ]
    },
    // NIVEL 6 - Jefe final: 3 fases
    {
        fases: [
            { score: 7,  lives: 4, pinsXPos: 650 },
            { score: 9,  lives: 4, pinsXPos: 1450 },
            { score: 12, lives: 4, pinsXPos: 2250 }
        ],
        monedas: 10,
        largo: 2400,
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [350, 400, 480, 490, 15] },
            { tipo: "CuboLava", obstaculo: [1150, 400] },
            { tipo: "DiabloLaura", obstaculo: [1300, 500] },
            { tipo: "DiabloMarchito", obstaculo: [1950, 470] },
            { tipo: "DiablilloPetreo", obstaculo: [2080, 380, 2120, 500, 15] }
        ]
    }
];

export default Levels;
