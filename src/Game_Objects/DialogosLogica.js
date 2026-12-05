export default class DialogosLogica extends Phaser.Events.EventEmitter {
    constructor(scene) {
        super();
        this.scene = scene;

        const W = scene.scale.width;
        const H = scene.scale.height;

        this.vel = 20;

        //imagen del personaje
        this.portrait = scene.add.image(W/5, H - 20, "petraGrande").setOrigin(0.5, 1).setDepth(10).setVisible(false).setFlipX(true);
        //caja donde se va a mostrar el dialogo
        this.caja = scene.add.rectangle(W / 2, H - 100, 760, 160, 0x211e29, 0.7).setStrokeStyle(4, 0xff527d).setDepth(20);
        //nombre del personaje que está hablando
        this.nombre = scene.add.text(60, H - 195, "", {
            font: "bold 22px Arial", color: "#ffd166", backgroundColor: "#7e294e", padding: { x: 12, y: 4 }
        }).setDepth(21);
        //el texto con el dialogo
        this.texto = scene.add.text(60, H - 155, "", {
            font: "22px Arial", color: "#f6f1e8", wordWrap: { width: 680, useAdvancedWrap: true }
        }).setDepth(22);
        //una flechita que sale al final cuando la linea de dialogo se ha acabado
        this.flechita = scene.add.text(W - 60, H - 60, "▼", { font: "20px Arial", color: "#ffd166" })
            .setDepth(21).setVisible(false);
        //tween para que la flechita suba arriba y abajo
        scene.tweens.add({ 
            targets: this.flechita,
            y: "+=6",
            yoyo: true,
            repeat: -1,
            duration: 400 
        })

        this.setVisible(false);
        this.activa = false;
    }

    //metodo que inicia una secuencia diálogo
    iniciar(lineas) {
        this.lineas = lineas;
        this.indice = 0;
        this.activa = true;
        this.setVisible(true);
        this.mostrarLinea();
    }

    //pone el nombre de la persona y su portrait y llama al metodo de escribir la linea
    mostrarLinea() {
        const l = this.lineas[this.indice];
        this.nombre.setText(l.pers).setVisible(!!l.pers);
        this.flechita.setVisible(false);
        //esto va a animar la entrada del portrait solo si no habia un personaje o si se cambia
        if (l.portrait) {
            const cambia = !this.portrait.visible || this.portrait.texture.key !== l.portrait;
            this.portrait.setTexture(l.portrait).setVisible(true);
            if (cambia) {
                const destinoX = this.scene.scale.width/5;
                this.scene.tweens.killTweensOf(this.portrait);
                this.portrait.setAlpha(0).setX(destinoX - 60);
                this.scene.tweens.add({
                    targets: this.portrait,
                    alpha: 1,
                    x: destinoX,
                    duration: 250,
                    ease: "Power2"
                });
            }
        }
        else {
            this.portrait.setVisible(false);
        }

        this.emit("linea", this.indice, l);
        this.escribir(l.dialogo);
    }

    //escribe el diálogo según la velocidad que le pongas 
    escribir(dialogo) {
        this.lineaActual = this.texto.getWrappedText(dialogo).join("\n");
        this.escribiendo = true;
        let i = 0;
        this.texto.setText("");
        this.timer = this.scene.time.addEvent({
            delay: this.vel,
            repeat: this.lineaActual.length - 1,
            callback: () => {
                this.texto.setText(this.lineaActual.substring(0, ++i));
                if (i >= this.lineaActual.length) this.finEscritura();
            }
        });
    }

    //lo que se llama al terminar la linea de dialogo en especifico que estaba escribiendo
    finEscritura() {
        this.escribiendo = false;
        this.flechita.setVisible(true);
    }

    //metodo para avanzar y pasar a la siguiente linea de dialogo
    avanzar() {
        if (!this.activa) return;
        if (this.escribiendo) {
            this.timer.remove();
            this.texto.setText(this.lineaActual);
            this.finEscritura();
            return;
        }
        this.indice++;
        if (this.indice >= this.lineas.length) this.cerrar();
        else this.mostrarLinea();
    }

    //se termina la secuencia de dialogo
    cerrar() {
        this.activa = false;
        this.setVisible(false);
        this.emit("fin");
    }

    //para hacer visible los elementos del diálogo
    setVisible(v) {
        [this.caja, this.nombre, this.texto, this.flechita].forEach(o => o.setVisible(v));
        if (!v) this.portrait.setVisible(false);
    }
}