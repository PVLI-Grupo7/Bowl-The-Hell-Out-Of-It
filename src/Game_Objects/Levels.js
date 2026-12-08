const Levels = [
    // NIVEL 0
    {
        lives: 3,
        obstacles: 2,
        score: 10,
        largo: 3200,
        monedas: 3,
        largo: 1600,
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [350, 430, 500, 480, 15] }
        ]
    },
    // NIVEL 1
    {
        lives: 3,
        obstacles: 3,
        score: 30,
        monedas: 5,
        largo: 800,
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
        monedas: 7,
        largo: 800,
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
        monedas: 7,
        largo: 800,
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
        monedas: 10,
        largo: 800,
        enemigos: [
            { tipo: "DiabloLaura", obstaculo: [340, 430] },
            { tipo: "DiabloMarchito", obstaculo: [430, 490] },
            { tipo: "CuboLava", obstaculo: [520, 440] }
        ]
    },
    // NIVEL 5 boss
    {
        fases: [
            { score: 3,  lives: 4, pinsXPos : 650},
            { score: 4,  lives: 4, pinsXPos : 1450},
            { score: 50, lives: 4, pinsXPos : 2250}
        ],
        enemigos: [
            { tipo: "DiablilloPetreo", obstaculo: [300, 430, 500, 430, 15]},
            { tipo: "DiabloLaura", obstaculo: [400, 460]},
            { tipo: "CuboLava", obstaculo: [400, 520]}
        ],
        largo : 2400
    }
];

export default Levels;
