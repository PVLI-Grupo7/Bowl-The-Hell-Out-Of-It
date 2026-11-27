export class Obstaculo extends Phaser.GameObjects.Image {

    constructor(scene, x, y, texture, w, h) {
        super(scene, x, y, texture);
        this.scene = scene;

        this.scene.add.existing(this);
        // true = StaticBody
        this.scene.physics.add.existing(this, true);

        if (w && h) {
            this.setDisplaySize(w, h);
            this.body.updateFromGameObject();
        }

        this.setDepth(2);
    }

    crearObstaculo(radio) {
        this.setDisplaySize(radio * 2, radio * 2);
        this.body.updateFromGameObject();
        this.body.setCircle(radio);
    }

    tintarBola(ball, color) {
        if (typeof ball.setTint === "function") {
            ball.setTint(color);
        } else if (Array.isArray(ball.list)) {
            ball.list.forEach(hijo => {
                if (typeof hijo.setTint === "function") hijo.setTint(color);
            });
        } else if (ball.sprite && typeof ball.sprite.setTint === "function") {
            ball.sprite.setTint(color);
        }
    }

    mostrarAviso(x, y, texto, color = "#ffffff") {
        if (typeof this.scene.mostrarFeedback === "function") {
            this.scene.mostrarFeedback(x, y, texto, color);
        }
    }

    conectaConBola(ball) {
        return this.scene.physics.add.overlap(ball, this, () => {});
    }
}

// ROCA -> inamovible
export class Roca extends Obstaculo {
    constructor(scene, x, y, r = 15) {
        super(scene, x, y, "Roca");
        this.crearObstaculo(r);
    }

    conectaConBola(ball) {
        return this.scene.physics.add.collider(ball, this);
    }
}

// MAGMA -> los 2 próximos bolos que golpee la bola dan 0 puntos
export class Magma extends Obstaculo {
    constructor(scene, x, y, r = 22) {
        super(scene, x, y, "Roca");
        this.setTint(0xff0000);
        this.setAlpha(0.85);
        this.crearObstaculo(r);

        this.bolosAIncinerar = 2;
        this.bolasAfectadas = new WeakSet();
    }

    conectaConBola(ball) {
        return this.scene.physics.add.overlap(ball, this, () => {
            if (!ball.body) return;
            if (!ball.hasAlreadyBeenTrown && ball.body.velocity.length() < 5) return;
            if (this.bolasAfectadas.has(ball)) return;

            this.bolasAfectadas.add(ball);
            ball.bolosIncineradosPendientes = (ball.bolosIncineradosPendientes || 0) + this.bolosAIncinerar;
            this.tintarBola(ball, 0xff4500);
            this.mostrarAviso(this.x, this.y - 25, "efecto magma (" + ball.bolosIncineradosPendientes + " bolos = 0 pts)");

            if (typeof this.scene.actualizarHudEstado === "function") {
                this.scene.actualizarHudEstado();
            }
        });
    }
}

// ARENA DE ALMAS -> reduce  velocidad un 50% al pisarla
export class ArenaAlmas extends Obstaculo {
    constructor(scene, x, y, r = 30) {
        super(scene, x, y, "Roca");
        this.setTint(0x8b5a2b);
        this.setAlpha(0.75);
        this.crearObstaculo(r);

        this.factorVelocidad = 0.5; // conserva el 50% de velocidad (reduce un 50%)
        this.bolasAfectadas = new WeakSet();
    }

    conectaConBola(ball) {
        return this.scene.physics.add.overlap(ball, this, () => {
            if (!ball.body) return;
            if (!ball.hasAlreadyBeenTrown && ball.body.velocity.length() < 5) return;
            if (this.bolasAfectadas.has(ball)) return;

            this.bolasAfectadas.add(ball);
            ball.body.velocity.scale(this.factorVelocidad);
            this.mostrarAviso(this.x, this.y - 25, "velocidad - 50%");
        });
    }
}

// VACÍO DE AURA -> quita aura a la bola actual y a la siguiente, sin afectar a los puntos de bolos
export class VacioAura extends Obstaculo {
    constructor(scene, x, y, r = 20) {
        super(scene, x, y, "Aura");
        this.setTint(0x9d4edd);
        this.setAlpha(0.85);
        this.crearObstaculo(r);

        this.bolasAfectadas = new WeakSet();
    }

    conectaConBola(ball) {
        return this.scene.physics.add.overlap(ball, this, () => {
            if (!ball.body) return;
            if (!ball.hasAlreadyBeenTrown && ball.body.velocity.length() < 5) return;
            if (this.bolasAfectadas.has(ball)) return;

            this.bolasAfectadas.add(ball);

            if (typeof ball.quitarAura === "function") 
                {
                ball.quitarAura();
            } else {
                ball.aura = 0;
            }

            this.scene.auraTiroActual = 0;
            this.scene.siguienteBolaSinAura = true;
            this.tintarBola(ball, 0x9d4edd);
            this.mostrarAviso(this.x, this.y - 25, "te quedas sin aura");

            if (typeof this.scene.actualizarHudEstado === "function") 
            {
                this.scene.actualizarHudEstado();
            }
        });
    }
}

export default Obstaculo;