//IMPORTANTE: PARA QUE EL DISPLAY DEL RAIL SEA EL CORRECTO!!!
//al ser esto una imagen, tras añadir la variable del tipo de esta imagen y añadirla a la escena,
//esta debe de tener las siguientes especificaciones para que se vea correctamente:
//[nomVar].setScale(2).setOrigin(0.2, 0.5).setDepth(95);

export default class railBolas extends Phaser.GameObjects.Image{
    constructor(scene, x, y, texture) {
        super(scene, x, y, texture);
        this.scene.add.existing(this);
        this.inventario = this.scene.game.registry.get("inventario");

        //contenedor en donde se van a guardar las imagenes
        this.contenedor = this.scene.add.container(x, y);

        //texto y globo de texto que mostrará la info cuando se pase el cursor por encima
        this.info = scene.add.text(0, 0, "", {font: "15px Arial", color: "#272525"}).setOrigin(0, 1).setScrollFactor(0, 0);
        this.info.setDepth(101);
        this.info.setVisible(false);

        this.globoText = scene.add.image(0, 0, "globoText").setOrigin(0, 1);
        this.globoText.setDepth(100);
        this.globoText.setFlipX(true);
        this.globoText.setVisible(false);

        this.mostrarRail();
    }

    //método que muestra los primeros 3 items en pantalla, se debe de llamar para que se actualize
    mostrarRail(){
        this.contenedor.removeAll(true);
        const primeros = this.inventario.items.slice(0, 3);
        const padding = 5;

        primeros.forEach((item, i) => {
            const img = new Phaser.GameObjects.Image(this.scene, i * 40, -5, item.textura, item.frame);
            img.setInteractive();
            img.setScale(3).setDepth(90);

            //te muestra la info acerca del item. Además, crea el globo de texto dependiendo del tamaño del texto
            img.on("pointerover", () => {
                this.info.setText(item.info);
                const padx = this.contenedor.x + img.x - this.info.width;
                const pady = this.contenedor.y + img.y - 60;
                this.info.setPosition(padx, pady + 20).setVisible(true);

                this.globoText.setDisplaySize(this.info.width * 1.3 + padding * 2, this.info.height * 2 + padding * 2)
                this.globoText.setPosition(this.info.x - 50, pady + 45).setVisible(true);
            });

            img.on("pointerout", () => {
                this.info.setVisible(false);
                this.globoText.setVisible(false);
            });

            this.contenedor.add(img);
        });
    }
}