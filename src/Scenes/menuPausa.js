import Boton from '../Game_Objects/Boton.js';

export default class menuPausa extends Phaser.Scene {

    constructor() {
        super({ key: "menuPausa"});
    }

    init(data) {
        this.previousScene = data.previousScene;    //necesario para guardar el nombre de la escena en la que pausamos
        this.soloConfig = data.soloConfig || false;
    }

    create() {
        this.ancho = this.scale.width - this.scale.width/5
        this.alto = this.scale.height - this.scale.height/5
        this.izq = this.scale.width/2 - 130;    //columnas de los botones
        this.der = this.scale.width/2 + 130;
        this.contenedor = this.add.container(0, 0);
        if (this.soloConfig)
        {
            this.mostrarConfig();
        }
        else{
            this.mostrarMenuPausa();
        }
        this.contenedor.setDepth(100);
    }

    //fondo oscuro y titulo de cada pantalla del menu
    ponerFondo(titulo){
        const fondo = this.add.rectangle(this.scale.width/2, this.scale.height/2, this.ancho, this.alto, 0x000000, 0.7);
        const texto = this.add.text(this.scale.width/2, 120, titulo, {
            fontFamily: "Arial",
            fontSize: 48,
            fontStyle: "bold",
            color: "#ffb347",
            stroke: "#2a0800",
            strokeThickness: 6
        }).setOrigin(0.5);
        this.contenedor.add([fondo, texto]);
    }

    //el primer menu que se muestra al entrar al menu de pausa
    mostrarMenuPausa(){
        this.contenedor.removeAll(true);    //se limpia y se pone
        this.ponerFondo("PAUSA");

        const reanudar = new Boton(this, this.izq, 270, "REANUDAR", () => {   //botón para reanudar la escena
            this.scene.resume(this.previousScene);      //la escena anterior se reanuda y luego cierro esta
            this.scene.stop();
        }, 230);

        const menuPrinc = new Boton(this, this.der, 270, "MENU INICIO", () => {    //botón para irse al menu de inicio
            this.scene.stop();
            this.scene.stop(this.previousScene);
            this.scene.start("MainMenu");
        }, 230);

        const creditos = new Boton(this, this.izq, 400, "CREDITOS", () => {this.mostrarCreditos()}, 230);   //botón para ver los creditos

        const configs = new Boton(this, this.der, 400, "CONFIGURACION", () => {this.mostrarConfig()}, 230);   //botón para ver la configuración

        this.contenedor.add([reanudar, menuPrinc, creditos, configs]);
    }

    //esto se muestra al darle al botón de créditos
    mostrarCreditos(){
        this.contenedor.removeAll(true);
        this.ponerFondo("CREDITOS");

        const texto = this.add.text(this.scale.width/2, 270,
            "Alejandro de Haro Morales\nDiego García Alonso\nAdán Calvo Durán\nJavier de Sala Rodríguez",
            {font: "36px Arial", color: "#ffffff", align: "center"}).setOrigin(0.5);
        this.contenedor.add(texto);

        // Botón para volver
        const volver = new Boton(this, this.scale.width/2, 440, "VOLVER", () => {this.mostrarMenuPausa()});
        this.contenedor.add(volver);
    }

    //esto se muestra al darle al botón de configuración
    mostrarConfig(){
        this.contenedor.removeAll(true);
        this.ponerFondo("CONFIGURACIÓN");

        const music = new Boton(this, this.scale.width/2, 270, this.textoSonido(this.sound.mute), () => {
            const mute = !this.sound.mute;
            this.sound.mute = mute;
            music.setTexto(this.textoSonido(mute));
        }, 260);
        this.contenedor.add(music);

        const volver = new Boton(this, this.scale.width/2, 400, "VOLVER", () => {
        if (this.soloConfig)
            {
            this.scene.resume(this.previousScene);
            this.scene.stop();
            }
            else this.mostrarMenuPausa();

        });
        this.contenedor.add(volver);
    }

    textoSonido(mute){
        return mute ? "SONIDO: NO" : "SONIDO: SI";
    }
}
