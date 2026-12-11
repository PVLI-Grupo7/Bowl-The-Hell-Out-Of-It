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
            const azufreGuardado = Number(localStorage.getItem("pinesAzufre")) || 0;
            if (azufreGuardado > 0 && inv.modifySulfur) {
                inv.modifySulfur(azufreGuardado);
            }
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
            // const gM = this.registry.get("gameManager");
            // gM.startGame(this.registry);
            // inventario.modifyMoney(gM.getPasiva("monedasIniciales"));

            // this.registry.set("statsPartida", {
            //     puntosTotales: 0,
            //     plenos: 0,
            //     semiplenos: 0,
            //     nivelesCompletados: 0,
            //     minibossDerrotados: 0,
            //     azufreExtra: 0
            // });

            // this.registry.set("level", 0);
            // this.scene.start("FinalScene");
            
            // if (gM) {
            //     const desbloqueados = JSON.parse(localStorage.getItem("personajesDesbloqueados")) || ["petra"];
            //     desbloqueados.forEach(id => gM.unlockPj(id));
            //     const seleccionado = localStorage.getItem("personajeSeleccionado");
            //     if (seleccionado && gM.isUnlocked(seleccionado)) {
            //         gM.selectPj(seleccionado);
            //     }}

            // // si es Mammon suma 3 monedas iniciales y si no 0
            // inventario.modifyMoney(gM.getPasiva("monedasIniciales"));
            // gM.startGame(this.registry);

            // this.registry.set("statsPartida", {
            //     puntosTotales: 0,
            //     plenos: 0,
            //     semiplenos: 0,
            //     nivelesCompletados: 0
            // });

            // this.registry.set("level", 0);
            // this.scene.start("FinalScene");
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


        /*

        let startButton = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY , "Start",{
            fontFamily: "arcade",
            align: "center",
            fontSize: 20,
        }).setOrigin(0.5).setInteractive();

        startButton.on('pointerdown', pointer =>{
             this.scene.start("PlayScene");
        });
        */


        /*let button_Trial_Scene1 = this.add.image(this.scale.width/4,this.scale.height/3,"Button_Scene_Adan");
        this.add.text(this.scale.width/2,this.scale.height*2/3,
            // "El botón a la izquierda es la version más avanzada, \n el del medio es la tienda y el de la derecha es una prueba para el enemigo \n (instancia un objeto al ser invocado, hay que darle a la w repetidas veces para que muera)",{
            fontFamily: "Arial",
            align: "center",
            fontSize: 15,
            color: "rgb(26, 194, 14)"
        }).setOrigin(0.5);
        button_Trial_Scene1.setInteractive();
        button_Trial_Scene1.on("pointerup",()=>{this.scene.start("Trial_Scene_Adan");})

        let button_javier = this.add.image(this.scale.width - 200,this.scale.height/3,"escena").setScale(0.4,0.4);
        button_javier.setInteractive();
        button_javier.on("pointerup",()=>{this.scene.start("EscenaAlejandro");})

         // boton tienda de personajes
        let botonReset = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY + 280, "ReiniciarSkins", {
             fontFamily: "Arial", 
            color: "rgb(231, 231, 231)" ,
            backgroundColor: "rgb(143, 4, 4)", 
            padding: {x: 20, y: 10} // borde
        }).setOrigin(0.5).setInteractive({useHandCursor: true});

        // le he metido un log porque la escena no esta creada todavia
        botonReset.on("pointerup", () => { // se ejecuta cuando el jugador sueltao el clic del raton
            localStorage.removeItem('skinsOwned');
            localStorage.removeItem('skinSelected');
        });*/
    }
}
