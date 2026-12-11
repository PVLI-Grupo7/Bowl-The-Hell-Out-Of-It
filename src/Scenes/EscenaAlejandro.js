import ItemTienda from "../Game_Objects/ItemTienda.js";
import Player from "../Game_Objects/Player.js";
import Inventario from "../Game_Objects/inventario.js";
import bola from "../Game_Objects/BowlingBall.js";
import Wall from "../Game_Objects/Wall.js";
import railBolas from "../Game_Objects/railBolas.js"
import Levels from "../Game_Objects/Levels.js";

import {listaBolo, listaPin} from "../Game_Objects/catalogo.js";

export default class EscenaAlejandro extends Phaser.Scene {
    constructor() {
        super({ key: "EscenaAlejandro" });

        this.itemTienda1;       //los items que se muestran en la tienda
        this.itemTienda2;
        this.Restock1;          //botones de restock
        this.Restock2;
        this.inventario;        //inventario del jugador
        this.textoInnecesario;  //texto que en verdad no hace falta, es solo para rellenar una funcion del player que no se usa aqui
    }

    create(){
        this.gM = this.registry.get("gameManager");

        //Imagen de fondo de la tiena
        this.tienda = this.add.image(0, 0, "Tienda").setOrigin(0,0);
        this.tienda.setDisplaySize(this.scale.width,this.scale.height);
        this.tienda.setDepth(0);

        this.probExtra = {
            Pmis: this.gM.getPasiva("extraPinMisil"),
            Pdia: this.gM.getPasiva("extraPinDiamante"),
            Bgul: this.gM.getPasiva("extraBolaGulosa"),
            Bira: this.gM.getPasiva("extraBolaIra"),
            Bluj: this.gM.getPasiva("extraBolaLujuria")
        };

        //Creacion de los items de tienda (primero necesito las texturas)
        //pin
        this.pinTienda = {...this.elegirItemProb(listaPin)};
        this.pinTienda.precio = this.calculatePrice();
        this.itemTienda1 = new ItemTienda(this, 690, 188, "Pin_Sprite");
        this.itemTienda1.setFrame(this.pinTienda.frame);
        this.itemTienda1.datos = this.pinTienda;
        this.itemTienda1.setScale(3);
        this.itemTienda1.setDepth(1);
        this.itemTienda1.setOrigin(0,0);

        
        //bola
        this.bolaTienda = {...this.elegirItemProb(listaBolo)};
        this.bolaTienda.precio = this.calculatePrice();
        this.itemTienda2 = new ItemTienda(this, 680, 348, "Aura");
        this.itemTienda2.setFrame(this.bolaTienda.frame);
        this.itemTienda2.datos = this.bolaTienda;
        this.itemTienda2.setScale(3);
        this.itemTienda2.setDepth(1);
        this.itemTienda2.setOrigin(0,0);


        //globo de texto con la info
        this.globoText = this.add.image(280, 90, "globoText");
        this.globoText.setScale(0.4, 0.15);
        this.globoText.setFlipX(true);
        this.globoText.setFlipY(true);
        this.globoText.setVisible(false);

        
        //Texto de información según el item de la tienda que se seleccione con el ratón
        this.info = this.add.text(60, 60, "", {font: "20px Arial", color: "#272525"}).setOrigin(0, 0).setScrollFactor(0, 0);
        this.info.setVisible(false);


        //loro pirata (se llama gustavo)
        this.gustavo = this.add.sprite(600, 100, "loro");
        this.gustavo.play("loro_idle");
        this.gustavo.setScale(4);
        this.gustavo.setDepth(10);
        //si le pasas el cursor por encima te dice como vender las bolas
        this.gustavo.setInteractive();
        this.gustavo.on("pointerover", () => {
            this.info.setText("Lo de abajo es tu inventario de bolas.\nSólo puedes tener " + this.inventarioMax + " al mismo tiempo,\nsi quieres cambiar alguna, véndemela");
            this.globoText.setVisible(true);
            this.info.setVisible(true);
        });
        this.gustavo.on("pointerout", () => {
            this.info.setVisible(false);
            this.globoText.setVisible(false);
        });


        //texto para el tamaño del inventario
        this.taminv = this.add.text(30, 450, "0 / 6", {font: "20px Arial", color: "#272525"}).setOrigin(0, 0)


        this.mostrarInfo(this.itemTienda1);
        this.mostrarInfo(this.itemTienda2);


        //Creacion de la flecha para cambiar de escena
        this.arrow = this.add.image(680, 268, "redArrow").setOrigin(0,0);
        this.arrow.setScale(0.25);
        this.arrow.setDepth(1);

        this.arrow.setInteractive();
        this.arrow.on("pointerover", () => {
            this.info.setText("Cuando hayas terminado tus compras, lanza\nla bola aquí y pasarás al siguiente nivel");
            this.globoText.setVisible(true);
            this.info.setVisible(true);
        });

        this.arrow.on("pointerout", () => {
            this.info.setVisible(false);
            this.globoText.setVisible(false);
        });
        

        //Creacion de los items de restock, junto a sus fisicas y su informacion
        this.Restock1 = this.add.sprite(250, 190, "restock").setOrigin(0,0);
        this.Restock1.setScale(2);
        this.Restock1.setDepth(100);
        this.Restock1.play("restock_cycle");

        this.physics.add.existing(this.Restock1);
        this.Restock1.body.setImmovable(true);

        this.Restock1.setInteractive();
        this.Restock1.on("pointerover", () => {
            this.info.setText("Si lanzas tu bola a este objeto, los items\nque ves en la tienda se cambiarán por otros.\nAunque cuesta 1 moneda");
            this.globoText.setVisible(true);
            this.info.setVisible(true);
        });

        this.Restock1.on("pointerout", () => {
            this.info.setVisible(false);
            this.globoText.setVisible(false);
        });

        this.Restock2 = this.add.sprite(250, 365, "restock").setOrigin(0,0);
        this.Restock2.setScale(2);
        this.Restock2.setDepth(100);
        this.Restock2.play("restock_cycle");

        this.physics.add.existing(this.Restock2);
        this.Restock2.body.setImmovable(true);

        this.Restock2.setInteractive();
        this.Restock2.on("pointerover", () => {
            this.info.setText("Si lanzas tu bola a este objeto, los items\nque ves en la tienda se cambiarán por otros.\nAunque cuesta 1 moneda");
            this.globoText.setVisible(true);
            this.info.setVisible(true);})

        this.Restock2.on("pointerout", () => {
            this.info.setVisible(false);
            this.globoText.setVisible(false);
        });



        //Aqui se crea el jugador y su inventario (si no existen ya)
        if (!this.registry.has("inventario")) {
            this.registry.set("inventario", new Inventario());
        }
        this.inventario = this.registry.get("inventario");

        const personaje = this.gM.pj;

        this.player = new Player(this, 60, 300, personaje, this.inventario, () => {});
        this.player.setScale(3);

        //Pasiva Petra -- Si no es ella no hay reroll gratis
        this.rerollsGratis = this.gM.getPasiva("rerollGratis");

        const lvlData = Levels[this.registry.get("level")];
        this.inventarioMax = lvlData.lives || lvlData.fases.reduce((suma, fase) => suma + fase.lives, 0);

        //Creacion de la bola
        this.ball = new bola(this, 200, 300, "Ball", Phaser.Math.Between(0, 15), 50, 2, 100,0,this.inventario.returnBallSkin());


        //Cajas de colisiones que encasan la tienda
        this.box = {};
            this.box.wall1 = new Wall(this, 685, 260, "pared", 150, 5, 2);
            this.box.wall2 = new Wall(this, 685, 340, "pared", 150, 5, 2);
            this.box.wallup = new Wall(this, 470, 180, "Wall_Prototype", 700, 5).setVisible(false);
            this.box.walldown = new Wall(this, 470, 420, "Wall_Prototype", 700, 5).setVisible(false);
            this.box.wallleft = new Wall(this, 165, 300, "Wall_Prototype", 5, 300).setVisible(false);
            this.box.wallright = new Wall(this, 765, 300, "Wall_Prototype", 5, 300).setVisible(false);

        this.physics.add.collider(this.ball, this.box.wall1);
        this.physics.add.collider(this.ball, this.box.wall2);
        this.physics.add.collider(this.ball, this.box.wallup);
        this.physics.add.collider(this.ball, this.box.walldown);
        this.physics.add.collider(this.ball, this.box.wallleft);
        this.physics.add.collider(this.ball, this.box.wallright);


        //Texto con el dinero
        this.textMoney = this.add.text(20, 200, "Dinero: " + this.inventario.dinero, { font: "20px Arial", fill: "#272525" }).setOrigin(0, 0).setScrollFactor(0,0);


        //Gestión de colisiones e información mostrada con los distintos items de la tienda
        this.physics.add.overlap(this.ball, this.Restock1, () => {
            this.randomizaTienda();
        });
        this.physics.add.overlap(this.ball, this.Restock2, () => {
            this.randomizaTienda();
        });


        //item de pin
        this.physics.add.overlap(this.ball, this.itemTienda1, (ball, item) => {
            //solo lo compra si el item no está en el inventario
            if (!this.inventario.hasItem(item.datos.id)){
                if (this.inventario.checkMoney() >= item.datos.precio){
                    item.comprarItem();
                    item.setVisible(false);
                    item.body.enable = false;
                    this.updateMoney();
                }
                else {
                    this.info.setText("No tienes dinero suficiente!!!");
                    this.globoText.setVisible(true);
                    this.info.setVisible(true);
                }
            }
            else{
                this.info.setText("Ya tienes este pin!\nDe nada te sirven copias de pines");
                this.globoText.setVisible(true);
                this.info.setVisible(true);
            }
            this.ball.reset();
        });


        //item de bola
        this.physics.add.overlap(this.ball, this.itemTienda2, (ball, item) => {
            if (this.inventario.items.length < this.inventarioMax){
                if (this.inventario.checkMoney() >= item.datos.precio){
                    item.comprarItem();
                    item.setVisible(false);
                    item.body.enable = false;
                    this.updateMoney();
                    this.mostrarInventario();
                }
                else {
                    this.info.setText("No tienes dinero suficiente!!!");
                    this.globoText.setVisible(true);
                    this.info.setVisible(true);
                }
            }
            else {
                this.info.setText("Tu inventario de bolas está lleno!\nPrueba a vender alguna para hacer espacio");
                this.globoText.setVisible(true);
                this.info.setVisible(true);
            }
            this.ball.reset();
        });


        //Hack de gemas infinitas clash royale (funciona en 2017!)
        this.teclaM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
        this.teclaM.on("down", () => {this.activaCheats();});

        this.physics.add.existing(this.arrow);
        this.arrow.body.setImmovable(true);
        this.physics.add.collider(this.ball, this.arrow, ()=> {
            this.scene.start("FinalScene");
        });


        //tecla para vender
        this.itemHover = null;
        this.teclaV = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.V);
        this.teclaV.on("down", () => {
            if (this.itemHover) {
                this.vendeItem(this.itemHover.item, this.itemHover.imagen);
            }
        });


        //Menú de pausa
        this.teclaEscape = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.teclaEscape.on("down", () => {
            if (this.scene.isActive("menuPausa")) return;   //sólo se puede abrir si está cerrada
            //lanzo la escena y mando el key de esta para que el init del menu de pausa lo pille
            this.scene.launch("menuPausa", {previousScene: this.scene.key});
            this.scene.bringToTop("menuPausa");
            this.scene.pause();
        })


        //Para resetear
        this.input.keyboard.on("keydown-R", () => this.ball.reset());


        //inventario
        this.mostrarInventario();


        //si no pongo esto por alguna razón al pausar y resumir la escena, el listener pillaba y ejecutaba vendeitem muchas veces 
        this.events.once("shutdown", () => {
            this.teclaV.removeAllListeners();
        });
    }

    activaCheats(){
        if (this.inventario)
        {
            this.inventario.modifyMoney(10);
            this.updateMoney();
        }
    }

    //Randomiza los items de la tienda si el jugador tiene el dinero suficiente y le resta 1 al dinero del jugador. Tambien se
    //asegura de que el item random es distinto al anterior
    randomizaTienda(){  
        if (this.inventario && (this.inventario.checkMoney() >= 1 || this.rerollsGratis > 0)){
            let npin = this.itemTienda1.datos.frame;
            let nbola = this.itemTienda2.datos.frame;

            //asi lo que saco es una copia del item del listado, no una referencia a este
            do {
                npin = {...this.elegirItemProb(listaPin)};
            } while(npin.frame == this.itemTienda1.datos.frame);

            do {
                nbola = { ...this.elegirItemProb(listaBolo)};
            } while(nbola.frame == this.itemTienda2.datos.frame);

            npin.precio = this.calculatePrice();
            nbola.precio = this.calculatePrice();
            
            let framePin = this.textures.get("Pin_Sprite").get(npin.frame)
            let frameBolo = this.textures.get("Aura").get(nbola.frame)

            this.itemTienda1.body.enable = true;
            this.itemTienda2.body.enable = true;

            this.itemTienda1.setFrame(framePin);
            this.itemTienda1.setVisible(true);
            this.itemTienda1.datos = npin;
            this.itemTienda2.setFrame(frameBolo);
            this.itemTienda2.setVisible(true);
            this.itemTienda2.datos = nbola;

            if(this.rerollsGratis > 0) this.rerollsGratis--;
            else this.inventario.modifyMoney(-1);

            this.updateMoney();
        }
        else {
            this.info.setText("No tienes dinero suficiente!!!");
            this.globoText.setVisible(true);
            this.info.setVisible(true);
        }
        this.ball.reset();
    }

    updateMoney(){
        this.textMoney.setText("Dinero: " + this.inventario.checkMoney());
    }

    //muestra la información del item sobre el cual el cursor esté en un globo de texto
    mostrarInfo(item) {
        item.setInteractive();

        item.on("pointerover", () => {
            this.info.setText(item.datos.info + "\nPrecio: " + item.datos.precio + " monedas");
            this.globoText.setVisible(true);
            this.info.setVisible(true);
        });

        item.on("pointerout", () => {
            this.info.setVisible(false);
            this.globoText.setVisible(false);
        });
    }

    update(time,delta){
        if (!this.ball || !this.ball.active || !this.ball.body) {
            return;
        }
        this.ball.update(time,delta);
        if((this.ball.hasAlreadyBeenThrown && (this.ball.body.velocity.x == 0 && this.ball.body.velocity.y == 0)))this.ball.reset();
    }

    //esta función se asegura de mostrar el inventario dependiendo de lo que tenga el jugador
    //también hace que los items mostrados sean interactivos, si pasas el cursor por encima
    //te dice lo que hacen además de mostrarte cómo venderlos
    mostrarInventario(){
        if(this.contenedor){
            this.contenedor.removeAll(true);
            this.contenedor.destroy();
        }
        this.contenedor = this.add.container(0, 0);
        this.itemHover = null;

        let listaItems = this.inventario.items;

        const x = 20;
        const y = 500;
        const separacion = 60;
        let indice = 0;

        //Slots de inventario
        for (let i = 0; i < this.inventarioMax; i++) {
            let hueco = this.add.image(x + i * separacion - 3, y - 3, "slotInventario").setScale(3).setOrigin(0, 0);
            this.contenedor.add(hueco);
        }

        listaItems.forEach((item) => {
            //Para dibujar la bola normal
            let textura = item.textura;
            let frame = item.frame;
            let desplazamiento = 0;
            if (item.frame == 0) {
                textura = "Ball";
                frame = item.colorFrame;
                desplazamiento = 3;
            }

            let auras = this.add.image(x + indice * separacion + desplazamiento, y + desplazamiento, textura, frame)
                .setScale(3)
                .setOrigin(0, 0)
                .setDepth(1)
                .setInteractive({useHandCursor: true});
            ++indice;
            this.contenedor.add(auras);

            //información
            auras.on("pointerover", () => {
                this.itemHover = {item, imagen: auras};
                this.info.setText(item.info + "\nPresiona V para vender (+2 monedas)");
                this.globoText.setVisible(true);
                this.info.setVisible(true);
            });
            auras.on("pointerout", () => {
                if (this.itemHover && this.itemHover.imagen === auras) {
                    this.itemHover = null;
                }

                this.info.setVisible(false);
                this.globoText.setVisible(false);
            });
        });
        this.taminv.setText(indice + " / " + this.inventarioMax);
    }

    //método que vende el item en específico
    vendeItem(item, imagen){
        this.itemHover = null;
        if (!this.inventario.removeItem(item)) return;

        imagen.destroy();                 // destruye esa imagen concreta
        this.inventario.modifyMoney(2);
        this.updateMoney();

        this.info.setVisible(false);
        this.globoText.setVisible(false);

        this.mostrarInventario();
    }

    //Para variar las probabiladades segun las pasivas
    elegirItemProb(lista){
        const bolsa = [];
        for (let i = 1; i < lista.length; i++) {  
            //Si esta en la tabla sino 0
            const prob = this.probExtra[lista[i].id] || 0;
            const copias = Math.round(3 * (1 + prob));
            for (let c = 0; c < copias; c++) bolsa.push(lista[i]);
        }
        return Phaser.Utils.Array.GetRandom(bolsa);
    }

    //Si el personaje es Mammon tiene 50 % en la tienda
    calculatePrice(){
        return Math.random() < this.gM.getPasiva("probRebaja") ? 2 : 4;
    }
}