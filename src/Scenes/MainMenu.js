import NormalBall from '../Game_Objects/Auras/BolaNormal.js';
import Inventario from '../Game_Objects/inventario.js';
import Player from '../Game_Objects/Player.js';

export default class MainMenu extends Phaser.Scene {
    constructor() {
        super({ key: "MainMenu" });
    }

    create() {
        // aqui va el titulo del juego
        this.add.text(this.cameras.main.centerX, this.cameras.main.centerY - 170,
            "Bowl The Hell Out Of It",{
            fontFamily: "Arial",
            align: "center",
            fontSize: 46,
            color: "rgb(231, 231, 231)"
        }).setOrigin(0.5);

        // inicializo el inventario en el registry para que asi se mantengan los datos y puntos de azufre 
        if (!this.registry.has("inventario")) {
            const inv = new Inventario();
            this.registry.set("inventario", inv);
        }
        const inventario = this.registry.get("inventario");

        this.add.text(20,20, "Pines de azufre: " + inventario.checkSulfur(),{
                fontFamily: "Arial",
                fontSize: 22,
                color: "rgb(13, 87, 207)"
        })
        
        // boton para ir a escena de batalla

        let botonJugar = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY - 40, "JUGAR", {
            fontFamily: "Arial", 
            color: "rgb(231, 231, 231)" ,
            backgroundColor: "rgb(143, 4, 4)", 
            padding: {x: 20, y: 10} // borde
        }).setOrigin(0.5).setInteractive({useHandCursor: true});

        botonJugar.on("pointerup", () => {
            inventario.resetInventoryGame();

            let gm = this.registry.get("gameManager");
            //Si es mammon suma 3 y sino nada
            inventario.modifyMoney(gm.getPasiva("monedasIniciales"));
            inventario.addItem(gm.getBolaInicialID());
            inventario.addItem("Bnom");
            inventario.addItem("Bnom");
            this.registry.set("level", 0);
            this.scene.start("FinalScene"); 
        });

        // boton tienda de personajes
        let botonTienda = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY + 40, "TIENDA", {
             fontFamily: "Arial", 
            color: "rgb(231, 231, 231)" ,
            backgroundColor: "rgb(143, 4, 4)", 
            padding: {x: 20, y: 10} // borde
        }).setOrigin(0.5).setInteractive({useHandCursor: true});

        // le he metido un log porque la escena no esta creada todavia
        botonTienda.on("pointerup", () => { // se ejecuta cuando el jugador sueltao el clic del raton
            this.scene.start("tiendaAzufre");
        });

        // boton tienda de skins
        let botonSkins = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY + 120, "SKINS", {
             fontFamily: "Arial", 
            color: "rgb(231, 231, 231)" ,
            backgroundColor: "rgb(143, 4, 4)", 
            padding: {x: 20, y: 10} // borde
        }).setOrigin(0.5).setInteractive({useHandCursor: true});

        // le he metido un log porque la escena no esta creada todavia
        botonSkins.on("pointerup", () => { // se ejecuta cuando el jugador sueltao el clic del raton
            this.scene.start("tiendaSkins");
        });


        // boton ajustes (he usado el menu de pausa)
        let botonAjustes = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY + 200, "AJUSTES", {
            fontFamily: "Arial", 
            color: "rgb(231, 231, 231)" ,
            backgroundColor: "rgb(143, 4, 4)", 
            padding: {x: 20, y: 10} // borde
        }).setOrigin(0.5).setInteractive({useHandCursor: true});

        botonAjustes.on("pointerup", () => { // se ejecuta cuando el jugador sueltao el clic del raton
            if (this.scene.isActive("menuPausa")) return;
            this.scene.launch("menuPausa", {previousScene: this.scene.key, soloConfig: true});
            this.scene.pause();
        });
        
        let musica = this.sound.get("Musica");
        if(!musica){
            musica = this.sound.add("Musica", { loop: true, volume: 0.02 });
            if(!musica.isPlaying){
                musica.play();
            }
        }
    }
}
