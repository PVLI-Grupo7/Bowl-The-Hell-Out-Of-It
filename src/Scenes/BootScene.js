import Inventario from "../Game_Objects/inventario.js"
import GameManager from "../Game_Objects/GameManager.js";

export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: "BootScene" });
    }

    preload() {
        this.load.image("Button_Scene_Adan","src/Game_Art/Scene_Button_Adan.png");
        this.load.image("TablaPuntuacion","src/Game_Art/TablaPuntuacion32x32px.png");
        this.load.image("TablaPuntuacion2","src/Game_Art/TablaPuntuacion32x32px_V2.png");
        this.load.image("Ball_Prototype","src/Game_Art/Ball_Prototype.png");
        this.load.image("Wall_Prototype","src/Game_Art/Wall_Prototype.png");
        this.load.image("pared", "src/Game_Art/Pared.png");
        this.load.image("Roca","src/Game_Art/Roca.png");
        this.load.spritesheet("Ball" , "src/Game_Art/Ball_Final/Bolas64x64px.png", {
            frameWidth:16,
            frameHeight:16
        });
        this.load.spritesheet("Aura", "src/Game_Art/Ball_Final/Auras72x72px.png", {
            frameWidth:18,
            frameHeight:18
        });
        this.load.image("ShineMask","src/Game_Art/Ball_Final/Mascara.png")
        this.load.spritesheet("Pin_Sprite", "src/Game_Art/Pin_Final/Pins70x25px.png", {
            frameWidth:10,
            frameHeight:25
        });
        this.load.spritesheet("BallSkins","src/Game_Art/Ball_Final/BallSkins160x64px.png",{
            frameWidth:32,
            frameHeight:32
        });
        this.load.image("ImageRastroLujuria","src/Game_Art/Ball_Final/PinkBlob16x16px.png")


        this.load.image("Tienda","src/Game_Art/FondoTiendaTemporal.png");
        this.load.image("fondoNivel", "src/Game_Art/fondoNivel.png");
        this.load.image("slotInventario", "src/Game_Art/slot_inventario.png");
        //https://www.google.com/search?client=opera-gx&hs=2Da&sca_esv=3d29df6f18e7399b&sxsrf=AKL5yDieP4JHCdW7TlstC_y4sjwlnqUpWQ:1796476902389&udm=2&fbs=ACAhTvwdifjn2dKXmjtOfBxVFl_koHVe5RLSnJlTH2QYaq_YVdLmrLcUHX_SwxOCJnubtIIHVRoe-tT9uyqq1HrjHtbcylL9zALCInbq8e_beLMl1fx3Al9zdWyYrNvwYsLNIGI8Kspve9Q6knsRJiZpSGvrGrg2neSkPicWUstRvPq6DEluF0Y&q=bolera&sa=X&ved=2ahUKEwjGqfT8rbyYAxUO4wIHHdJfAFgQtKgLegQILxAB&biw=1491&bih=754&dpr=1.25#sv=CAMSUxoyKhBlLUhwWTRuT1A3RHpUTHhNMg5IcFk0bk9QN0R6VEx4TToOQUxha0YtMlZpOXpENk0gBCoXCgFzEhBlLUhwWTRuT1A3RHpUTHhNGAEwAVACGAcgmoPt7wVKCBACGAEgAigB
        this.load.spritesheet("fondoNormal", "src/Game_Art/fondoNormal.png",{
            frameWidth: 800,
            frameHeight: 300
        })

        this.load.image("redArrow","src/Game_Art/flechaRoja.png");
        this.load.image("enemigo", "src/Game_Art/enemigo.png");
        this.load.image("escena", "src/Game_Art/escena.png");
        this.load.image("bolo","src/Game_Art/pin.png");
        this.load.image("suelo_pista", "src/Game_Art/Suelo_pista.png");
        this.load.image("pared_abajo", "src/Game_Art/Pared_abajo.png");
        this.load.image("pared_arriba", "src/Game_Art/Pared_arriba.png");
        this.load.image("pared_izq", "src/Game_Art/Pared_izquierda.png");
        this.load.image("globoText", "src/Game_Art/globoTexto.png");
        this.load.image("rail", "src/Game_Art/rail.png");
        this.load.spritesheet("restock", "src/Game_Art/restock.png",{
            frameWidth: 24,
            frameHeight: 23
        })

        this.load.spritesheet("petra", "src/Game_Art/petra.png",{
            frameWidth: 32,
            frameHeight: 33
        })
        this.load.spritesheet("goliath", "src/Game_Art/goliath.png",{
            frameWidth: 32,
            frameHeight: 33
        })
        this.load.spritesheet("azazel", "src/Game_Art/azazel.png",{
            frameWidth: 32,
            frameHeight: 32
        })
        this.load.spritesheet("mammon", "src/Game_Art/mammon.png",{
            frameWidth: 32,
            frameHeight: 32
        })
        this.load.spritesheet("lucifer", "src/Game_Art/lucifer.png",{
            frameWidth: 32,
            frameHeight: 32
        })
        
        this.load.image("petraGrande", "src/Game_Art/petra_portrait.png");
        this.load.image("mammonGrande", "src/Game_Art/mammon_portrait.png");
        this.load.image("goliathGrande", "src/Game_Art/goliath_portrait.png");
        this.load.image("azazelGrande", "src/Game_Art/azazel_portrait.png");

            
        this.load.image("empty_powerBar","src/Game_Art/Barra_marco.png");
        this.load.image("full_powerBar","src/Game_Art/Barra_relleno.png");
        this.load.image("direction_arrow", "src/Game_Art/Arrow.png");

        //Audio
        this.load.audio("Lanzamiento_bola", "src/Game_Art/Audio/Lanzamiento_Bola.mp3");
        this.load.audio("Musica", "src/Game_Art/Audio/Musica.wav");
        this.load.audio("colision_bola", "src/Game_Art/Audio/Colision_Bola.mp3");
        this.load.audio("bola_rodando", "src/Game_Art/Audio/Bola_Rodando.wav");
        this.load.audio("pin_cayendo", "src/Game_Art/Audio/Colision_Pin.mp3");

        //https://www.shutterstock.com/es/image-vector/pirate-parrot-character-pixel-art-tropical-1912242604?dd_referrer=https%3A%2F%2Fwww.google.com%2F
        this.load.spritesheet("loro", "src/Game_Art/loro.png",{
            frameWidth: 32,
            frameHeight: 32
        })

        this.load.spritesheet("magma", "src/Game_Art/Obstaculos/magmaSprite.png", {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet("arenaAlmas", "src/Game_Art/Obstaculos/arenaalmasSprite.png", {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet("vacioAura", "src/Game_Art/Obstaculos/vacioSprite.png", {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet("diabloLaura", "src/Game_Art/Enemigos/DiabloLaura.png", {
        frameWidth: 32,
        frameHeight: 32
        });
        this.load.spritesheet("diabloMarchito", "src/Game_Art/Enemigos/diabloMarchito.png", {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet("cuboLava", "src/Game_Art/Enemigos/cuboLava.png", {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet("diablilloPacotilla", "src/Game_Art/Enemigos/diablilloPacotilla.png", {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.image("derrota", "src/Game_Art/defeatScreen.png");
        this.load.image("victoria", "src/Game_Art/winScreen.png");
    }

    create() {
        this.createAnims();
        const gM = new GameManager();
        this.registry.set("gameManager", gM);
        //Si es la primera vez carga el tutorial, sino el menu
        if(gM.tutorialFirstTime){
            gM.startGame(this.registry);
            this.scene.start("TutorialScene");
        }
        else
            this.scene.start("MainMenu");
    }

    createAnims() {
        this.anims.create({
            key: "petra_idle",
            frames: this.anims.generateFrameNumbers("petra", { start: 0, end: 2 }),
            frameRate: 3,
            repeat: -1
        });
        this.anims.create({
            key: "azazel_idle",
            frames: this.anims.generateFrameNumbers("azazel", { start: 0, end: 2 }),
            frameRate: 3,
            repeat: -1
        });
        this.anims.create({
            key: "mammon_idle",
            frames: this.anims.generateFrameNumbers("mammon", { start: 0, end: 2 }),
            frameRate: 3,
            repeat: -1
        });
        this.anims.create({
            key: "goliath_idle",
            frames: this.anims.generateFrameNumbers("goliath", { start: 0, end: 2 }),
            frameRate: 3,
            repeat: -1
        });
        this.anims.create({
            key: "loro_idle",
            frames: this.anims.generateFrameNumbers("loro", {start: 0, end: 2}),
            frameRate: 3,
            repeat: -1
        });
        this.anims.create({
            key: "lucifer_idle",
            frames: this.anims.generateFrameNumbers("lucifer", {start: 0, end: 2}),
            frameRate: 3,
            repeat: -1
        });
        this.anims.create({
            key: "restock_cycle",
            frames: this.anims.generateFrameNumbers("restock", {start: 0, end: 1}),
            frameRate: 2,
            repeat: -1
        });

        // animaciones obstaculos

        this.anims.create({
            key: "magma",
            frames: this.anims.generateFrameNumbers("magma", { start: 0, end: 3 }),
            frameRate: 5,
            repeat: -1
        });
        this.anims.create({
            key: "arenaAlmas",
            frames: this.anims.generateFrameNumbers("arenaAlmas", { start: 0, end: 1 }),
            frameRate: 5,
            repeat: -1
        });
        this.anims.create({
            key: "vacioAura",
            frames: this.anims.generateFrameNumbers("vacioAura", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        //animaciones enemigos
        
        this.anims.create({
            key: "diabloLaura",
            frames: this.anims.generateFrameNumbers("diabloLaura", { start: 0, end: 13 }),
            frameRate: 2,
            repeat: -1
        });

        this.anims.create({
            key: "diabloMarchito",
            frames: this.anims.generateFrameNumbers("diabloMarchito", { start: 0, end: 7 }),
            frameRate: 2,
            repeat: -1
        });

        this.anims.create({
            key: "cuboLava",
            frames: this.anims.generateFrameNumbers("cuboLava", { start: 0, end: 10 }),
            frameRate: 2,
            repeat: -1
        });

        this.anims.create({
            key: "diablilloPacotilla",
            frames: this.anims.generateFrameNumbers("diablilloPacotilla", { start: 0, end: 14 }),
            frameRate: 2,
            repeat: -1
        });
    }
}
