//IMPORTANTE: PARA QUE EL DISPLAY DEL RAIL SEA EL CORRECTO!!!
//al ser esto una imagen, tras añadir la variable del tipo de esta imagen y añadirla a la escena,
//esta debe de tener las siguientes especificaciones para que se vea correctamente:
//[nomVar].setScale(2).setOrigin(0.2, 0.5).setDepth(95);
import BowlingBall from "./BowlingBall.js";
export default class railBolas extends Phaser.GameObjects.Image{
    constructor(scene, x, y, texture, ballskin) {
        super(scene, x, y, texture);
        this.ballSkin = ballskin;
        this.sceneRef = scene;
        this.scene.add.existing(this);

        //contenedor en donde se van a guardar las imagenes
        this.contenedor = this.scene.add.container(x, y);

        //texto y globo de texto que mostrará la info cuando se pase el cursor por encima
        this.info = scene.add.text(80, 130, "", {font: "15px Arial", color: "#272525"}).setOrigin(0, 0);
        this.info.setDepth(101);
        this.info.setVisible(false);

        this.globoText = scene.add.image(460, 200, "globoText").setOrigin(1, 1);
        this.globoText.setScale(0.3, 0.1);
        this.globoText.setFlipX(true);
        this.globoText.setDepth(100);
        this.globoText.setVisible(false);
    }

    //método que muestra los primeros 3 items en pantalla, se debe de llamar para que se actualize, se le pasa la lista de bolas para que muestre las tres siguientes de esa lista
    mostrarRail(listaDeBolas) {
        const itemlist = listaDeBolas;
        this.contenedor.removeAll(true);

        const primeros = itemlist.slice(0, 3);

        primeros.forEach((item, i) => {
            const bola = new BowlingBall(this.sceneRef, i * 40, -5, "Ball", item.colorFrame, 30, 2, 3, item.frame, this.ballSkin, true);

            // Interactividad
            bola.setSize(32, 32);
            bola.setInteractive();

            bola.on("pointerover", () => {
                this.info.setText(item.info);
                this.info.setVisible(true);
                this.globoText.setVisible(true);
            });

            bola.on("pointerout", () => {
                this.info.setVisible(false);
                this.globoText.setVisible(false);
            });

            this.contenedor.add(bola);

            console.log("Aura de la bola:", bola.aura);
            console.log("Sprite del aura:", bola.shine);
            console.log("Visible:", bola.shine?.visible);
            console.log("Alpha:", bola.shine?.alpha);
        });
    }
}