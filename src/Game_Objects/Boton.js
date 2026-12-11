export default class Boton extends Phaser.GameObjects.Container {
    constructor(scene, x, y, texto, accion, ancho = 168, tamLetra = 24){
        super(scene, x, y);

        this.escX = ancho / 48;
        this.escY = 3.5;

        this.fondo = scene.add.image(0, 0, "boton").setScale(this.escX, this.escY).setTint(0xcccccc);
        this.txt = scene.add.text(0, 0, texto, {
            fontFamily: "Arial",
            fontSize: tamLetra,
            fontStyle: "bold",
            color: "#ffe2b0",
            stroke: "#140808",
            strokeThickness: 4
        }).setOrigin(0.5);
        this.add([this.fondo, this.txt]);

        this.fondo.setInteractive({useHandCursor: true});
        this.fondo.on("pointerover", () => this.ponerEscala(1.06, true));
        this.fondo.on("pointerout", () => this.ponerEscala(1, false));
        this.fondo.on("pointerdown", () => this.ponerEscala(0.97, true));
        this.fondo.on("pointerup", () => {
            this.ponerEscala(1.06, true);
            accion();
        });

        scene.add.existing(this);
    }

    ponerEscala(factor, iluminado){
        this.fondo.setScale(this.escX * factor, this.escY * factor);
        this.txt.setScale(factor);
        if (iluminado) this.fondo.clearTint();
        else this.fondo.setTint(0xcccccc);
    }

    setTexto(texto){
        this.txt.setText(texto);
        return this;
    }
}
