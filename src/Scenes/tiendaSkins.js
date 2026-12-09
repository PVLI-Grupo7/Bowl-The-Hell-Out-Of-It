import BowlingBall from '../Game_Objects/BowlingBall.js';
import Inventario from '../Game_Objects/inventario.js';

export default class tiendaSkins extends Phaser.Scene {
    constructor() {
        super({ key: "tiendaSkins"});
    }

    nombresSkins = [
        "Bola Default",
        "Bola Acuática",
        "Bola Acuática Pero Más Picante",
        "Bola Fantasma",
        "Bola Festiva",
        "Bola Sirvienta",
        "Bola Furra",
        "Bola Traje Fino Señores",
        "José",
        "Bola Trauma Reciente"
    ];

    init(data) {
        this.previousScene = data.previousScene;    //necesario para guardar el nombre de la escena en la que pausamos
    }

    create() {

        this.gM = this.registry.get("gameManager");

        //obtengo el inventario y el jugador
        if(!this.registry.has("inventario"))
            this.registry.set("inventario", new Inventario());
        this.inventario = this.registry.get("inventario");

        this.skinsUnlocked;
        this.loadUnlockedSkins();
        this.selectedSkin;
        this.loadSelection();
        this.rotacionGuardada;
        this.loadRotation();

        this.rolling = false;
        this.skinActualRuleta = 0;

        //texto con el dinero 
        this.Dinero = this.add.text(150, this.scale.height/4 - 120, "Pines de azufre: " + this.inventario.checkSulfur(),{font: "bold 30px Arial", color: "#4646c0"});
        this.Dinero.setOrigin(0.5,0.5);
        this.Dinero.setDepth(5);

                //boton para volver al menu principal
        let volver = this.add.text(this.scale.width -100, this.scale.height/4 - 100, "VOLVER", 
            {
                font: "30px Arial",
                color: "#ffffff",
                backgroundColor: "#277a35",
                padding: {x: 20, y: 10}
        })
        volver.setOrigin(0.5)
        volver.setInteractive({useHandCursor: true});

        volver.on("pointerup", () => { // se ejecuta cuando el jugador sueltao el clic del raton
            this.scene.start("MainMenu"); 
        });

        // Zona superior
        this.zonaDesbloqueo = this.add.container(0, 0);

        const centroX = this.scale.width / 2;
        const centroY = this.scale.height / 4;

        // Marco de la casilla
        this.marcoSkin = this.add.rectangle(
            centroX,
            centroY,
            150,
            130,
            0x292929
        ).setStrokeStyle(3, 0xffffff);

        // Sprite que irá cambiando de skin
        this.casillaSkin = this.add.sprite(
            centroX,
            centroY,
            "BallSkins",
            1
        ).setDisplaySize(90, 90);

        this.casillaSkin.setVisible(false);

        // Texto del botón
        this.botonDesbloquear = this.add.text(
            centroX,
            this.scale.height / 2 - 45,
            "DESBLOQUEAR SKIN\n10 PINES DE AZUFRE",
            {
                font: "bold 22px Arial",
                color: "#ffffff",
                backgroundColor: "#4646c0",
                padding: { x: 15, y: 12 },
                align: "center"
            }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true });

        this.botonDesbloquear.on("pointerdown", () => {
            this.iniciarRuleta();
        });

        this.zonaDesbloqueo.add([
            this.marcoSkin,
            this.casillaSkin,
            this.botonDesbloquear
        ]);

        // Zona inferior izquierda
        this.zonaListaSkins = this.add.container(0, this.scale.height / 2);
        // Contenedor interior: aquí estarán los botones
        this.contenidoListaSkins = this.add.container(0, 0);
        this.zonaListaSkins.add(this.contenidoListaSkins);

        // Dimensiones de la zona visible
        this.anchoLista = this.scale.width * 0.58;
        this.altoLista = this.scale.height / 2;



        // Posición del contenido al hacer scroll
        this.scrollLista = 0;

        // Creamos los botones
        this.actualizarListaSkins();

        // Scroll con rueda del ratón o touchpad
        this.input.on("wheel", (pointer, gameObjects, deltaX, deltaY) => {

            // Solo desplazamos si el ratón está sobre la lista
            const dentroLista =
                pointer.x >= 0 &&
                pointer.x <= this.anchoLista &&
                pointer.y >= this.scale.height / 2 &&
                pointer.y <= this.scale.height;

            if (!dentroLista) return;

            this.scrollLista -= deltaY * 0.5;

            this.limitarScroll();

            this.contenidoListaSkins.y = this.scrollLista;
        });

        // Zona inferior derecha
        this.zonaPreview = this.add.container(
            this.scale.width * 0.58,
            this.scale.height / 2
        );

        // Marco gris detrás de la bola de preview
        this.marcoPreview = this.add.rectangle(
            this.scale.width * 0.79,
            this.scale.height * 0.70,
            200,
            200,
            0x292929
        ).setStrokeStyle(3, 0xffffff);

        this.marcoPreview.setDepth(90);

        this.botonRotacion = this.add.text(
            this.scale.width * 0.79,
            this.scale.height * 0.94,
            "",
            {
                font: "bold 18px Arial",
                color: "#ffffff",
                backgroundColor: "#4646c0",
                padding: { x: 15, y: 12 },
                align: "center"
            }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true });

        this.botonRotacion.on("pointerdown", () => {
            this.cambiarRotacion();
        });

        this.actualizarBotonRotacion();

        // Cámara exclusiva para la lista de skins
        this.camaraLista = this.cameras.add(
            0,
            this.scale.height / 2,
            this.anchoLista,
            this.altoLista
        );

        // La cámara empieza a observar el mundo desde la mitad de la pantalla
        this.camaraLista.setScroll(0, this.scale.height / 2);

        // La cámara principal no dibuja la lista
        this.cameras.main.ignore(this.zonaListaSkins);

        // La cámara de la lista ignora todos los elementos
        // excepto el contenedor de las skins
        const elementosEscena = this.children.list.filter(
            elemento => elemento !== this.zonaListaSkins
        );

        this.camaraLista.ignore(elementosEscena);
        this.crearPreview();


    }


    saveUnlockedSkins(){
        localStorage.setItem('skinsOwned', JSON.stringify(this.skinsUnlocked));
    }

    loadUnlockedSkins(){
        const read = localStorage.getItem('skinsOwned');
        if(read) this.skinsUnlocked = JSON.parse(read);
        else{
            this.skinsUnlocked = [0];
            this.saveUnlockedSkins();
        }
    }

    saveSelection(){
        localStorage.setItem('skinSelected', this.selectedSkin);
        this.inventario.setBallSkin(this.selectedSkin);
    }

    loadSelection(){
        const read = localStorage.getItem('skinSelected');
        if(read) this.selectedSkin = read;
        else{
            this.selectedSkin = 0;
            this.saveSelection();
        }
    }

    saveRotation(){
        localStorage.setItem('rotatesSkin',this.rotacionGuardada);
        this.inventario.setBallSkinRotates(this.rotacionGuardada);
    }

    loadRotation(){
        const read = localStorage.getItem('rotatesSkin');
        if(read !== null) this.rotacionGuardada = read;
        else{
            this.rotacionGuardada = false;
            this.saveRotation();
        }
    }

    iniciarRuleta() {

        if (this.rolling) return;

        const skinsDisponibles = [1, 2, 3, 4, 5, 6, 7, 8, 9]
            .filter(frame => !this.skinsUnlocked.includes(frame));

        if (skinsDisponibles.length === 0) {
            this.botonDesbloquear.setText("COLECCIÓN COMPLETA");
            return;
        }

            // Comprobar y descontar el precio
             if (!this.inventario.gastarSulfur(10)) {
            this.botonDesbloquear.setText("¡NO TIENES SUFICIENTE AZUFRE!");

                this.time.delayedCall(1500, () => {
            this.botonDesbloquear.setText("DESBLOQUEAR SKIN\n10 PINES DE AZUFRE");
            });

        return;
    }

    // Actualizar el dinero mostrado
    this.actualizarDinero();

        const skinGanadora = Phaser.Utils.Array.GetRandom(skinsDisponibles);

        this.rolling = true;
        this.botonDesbloquear.disableInteractive();

        // Mostramos la casilla durante la animación
        this.casillaSkin.setVisible(true);

        let cambiosRestantes = 20;
        let tiempoEntreCambios = 30;

        const cambiarSkin = () => {

            if (cambiosRestantes > 0) {

                const frameAleatorio =
                    Phaser.Utils.Array.GetRandom(skinsDisponibles);

                this.casillaSkin.setFrame(frameAleatorio);

                cambiosRestantes--;

                // Cada vez tarda un poco más en cambiar
                tiempoEntreCambios += 12;

                this.time.delayedCall(tiempoEntreCambios, cambiarSkin);

            } else {

                // Resultado final
                this.casillaSkin.setFrame(skinGanadora);

                this.desbloquearSkin(skinGanadora);

                this.marcoSkin.setFillStyle(0x228B22);

                // Todavía no permitimos otra ruleta

                // Ocultamos el resultado después de 2 segundos
                this.time.delayedCall(2000, () => {
                    this.casillaSkin.setVisible(false);
                    this.marcoSkin.setFillStyle(0x292929);

                    // Ahora sí permitimos iniciar otra ruleta
                    this.rolling = false;
                    this.botonDesbloquear.setInteractive({
                        useHandCursor: true
                    });
                });
            }
        };

        cambiarSkin();
    }

    desbloquearSkin(frame) {

        if (this.skinsUnlocked.includes(frame)) return;

        this.skinsUnlocked.push(frame);

        // Mantenemos la lista ordenada
        this.skinsUnlocked.sort((a, b) => a - b);

        this.saveUnlockedSkins();

        this.actualizarListaSkins();
    }

    actualizarListaSkins() {

        // Eliminamos los botones anteriores
        this.contenidoListaSkins.removeAll(true);

        // Incluimos únicamente las skins desbloqueadas
        const skins = [...this.skinsUnlocked].sort((a, b) => a - b);

        const anchoBoton = this.anchoLista - 40;
        const altoBoton = 55;
        const separacion = 12;

        skins.forEach((frame, i) => {

            const x = 20;
            const y = 20 + i * (altoBoton + separacion);

            const nombre = this.nombresSkins[frame];

            const estaSeleccionada = Number(this.selectedSkin) === frame;

            const boton = this.add.text(
                x,
                y,
                nombre,
                {
                    font: "bold 22px Arial",
                    color: "#ffffff",
                    backgroundColor: estaSeleccionada ? "#228B22" : "#4646c0",
                    padding: { x: 15, y: 15 },
                    fixedWidth: anchoBoton,
                    align: "center"
                }
            )
            .setOrigin(0, 0)
            .setInteractive({ useHandCursor: true });

            // Al pasar el ratón, preparamos la preview
            boton.on("pointerover", () => {
                this.skinPrevisualizada = frame;
            });

            boton.on("pointerout", () => {
                this.skinPrevisualizada = null;
            });

            // Al pulsar, equipamos la skin
            boton.on("pointerdown", () => {
                this.selectedSkin = frame;
                this.saveSelection();

                this.crearPreview();
                this.actualizarListaSkins();
            });

            this.contenidoListaSkins.add(boton);
        });

        // Altura total que ocupa la lista
        this.alturaContenido =
            20 + skins.length * (altoBoton + separacion);

        this.limitarScroll();

        this.contenidoListaSkins.y = this.scrollLista;
    }

    limitarScroll() {

        const desplazamientoMaximo = Math.max(
            0,
            this.alturaContenido - this.altoLista
        );

        this.scrollLista = Phaser.Math.Clamp(
            this.scrollLista,
            -desplazamientoMaximo,
            0
        );
    }

    update(time, delta) {
    if (this.previewBall && this.previewBall.active) {
        this.previewBall.spin(delta*0.05);
    }
}

    crearPreview() {

        // Si ya existe una preview, la destruimos
        if (this.previewBall) {
            this.previewBall.destroy();
            this.previewBall = null;
        }

        // Color aleatorio
        const colorAleatorio = Phaser.Math.Between(0, 15);

        // Creamos la nueva bola inactiva
        this.previewBall = new BowlingBall(
            this,
            this.scale.width * 0.79,
            this.scale.height * 0.70,
            "Ball",
            colorAleatorio,
            90,
            2,
            3,
            0,
            Number(this.selectedSkin),
            true
        );

        this.previewBall.setDepth(100);
    }

    cambiarRotacion(){
        this.rotacionGuardada = !this.rotacionGuardada;

        this.inventario.setBallSkinRotates(this.rotacionGuardada);

        this.saveRotation();

        this.actualizarBotonRotacion();

        this.crearPreview();
    }

    actualizarBotonRotacion(){
    this.botonRotacion.setText(
        this.rotacionGuardada
            ? "Rotación: ACTIVADA"
            : "Rotación: DESACTIVADA"
    );
    }


    actualizarDinero(){
    this.Dinero.setText(
        "Pines de azufre: " + this.inventario.checkSulfur()
    );
}
}
