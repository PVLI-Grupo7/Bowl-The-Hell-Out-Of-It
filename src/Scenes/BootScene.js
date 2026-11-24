import Inventario from "../Game_Objects/inventario.js"
export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: "BootScene" });
    }

    preload() {
        this.load.image("Button_Scene_Adan","src/Game_Art/Scene_Button_Adan.png");
        this.load.image("Ball_Prototype","src/Game_Art/Ball_Prototype.png");
        this.load.image("Wall_Prototype","src/Game_Art/Wall_Prototype.png");
        this.load.image("Roca","src/Game_Art/Roca.png");
        this.load.spritesheet("Ball" , "src/Game_Art/Ball_Final/Bolas64x64px.png", {
            frameWidth:16,
            frameHeight:16
        });
                this.load.spritesheet("Aura" , "src/Game_Art/Ball_Final/Auras72x72px.png", {
            frameWidth:18,
            frameHeight:18
        });
        this.load.image("ShineMask","src/Game_Art/Ball_Final/Mascara.png")

        this.load.image("Tienda","src/Game_Art/FondoTiendaTemporal.png");

        this.load.image("Pin1","src/Game_Art/pinNormal.jpg");
        this.load.image("Pin2","src/Game_Art/pinCutre1.jpg");
        this.load.image("Pin3","src/Game_Art/pinCutre2.jpg");
        this.load.image("Bola1","src/Game_Art/bolaNormal.jpg");
        this.load.image("Bola2","src/Game_Art/bolaCutre1.jpg");
        this.load.image("Bola3","src/Game_Art/bolaCutre2.jpg");
        this.load.image("redArrow","src/Game_Art/flechaRoja.png");
        this.load.image("Restock","src/Game_Art/Restock.jpg");
        this.load.spritesheet("ProtaIdle", "src/Game_Art/protag_temporaryIdle.png",{
            frameWidth: 87,
            frameHeight: 105
        })
        this.load.image("enemigo", "src/Game_Art/enemigo.png");
        this.load.image("escena", "src/Game_Art/escena.png");
        this.load.image("bolo","src/Game_Art/pin.png")
        this.load.image("suelo_pista", " src/Game_Art/Suelo_pista.png");
        this.load.image("pared_abajo", "src/Game_Art/Pared_abajo.png");
        this.load.image("pared_arriba", "src/Game_Art/Pared_arriba.png");
        this.load.image("pared_izq", "src/Game_Art/Pared_izquierda.png");

        
        this.load.image("chelan","src/Game_Art/chelan.png");
        this.load.image("kcalb","src/Game_Art/kcalb.png");
        this.load.image("froze","src/Game_Art/froze.png");

            
        this.load.image("empty_powerBar","src/Game_Art/Barra_marco.png");
        this.load.image("full_powerBar","src/Game_Art/Barra_relleno.png");
        this.load.image("direction_arrow", "src/Game_Art/Arrow.png");

        //Audio
        this.load.audio("Lanzamiento_bola", "src/Game_Art/Audio/Lanzamiento_Bola.mp3");
        this.load.audio("Musica", "src/Game_Art/Audio/Musica.wav");
        this.load.audio("colision_bola", "src/Game_Art/Audio/Colision_Bola.mp3");
        this.load.audio("bola_rodando", "src/Game_Art/Audio/Bola_Rodando.wav");
    }

    create() {
        this.createAnims();

        this.scene.start("MainMenu");
    }

    createAnims() {
        this.anims.create({
            key: "player_idle",
            frames: this.anims.generateFrameNumbers("ProtaIdle", { start: 0, end: 5 }),
            frameRate: 7,
            repeat: -1
        });
    }
}
