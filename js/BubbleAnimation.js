(function() {
    document.addEventListener('DOMContentLoaded', function() {
        var container = document.getElementById('circles-container');
        if (!container) {
            return;
        }

        var elements = container.querySelectorAll('.bubble');
        var bounds = { width: container.clientWidth, height: container.clientHeight };
        var balls = [];
        var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function maxX(ball) {
            return Math.max(0, bounds.width - ball.width);
        }

        function maxY(ball) {
            return Math.max(0, bounds.height - ball.height);
        }

        function setPosition(ball) {
            ball.element.style.transform = 'translate3d(' + ball.x + 'px, ' + ball.y + 'px, 0)';
        }

        function keepInside(ball) {
            if (ball.x < 0) {
                ball.x = 0;
                ball.vx = Math.abs(ball.vx);
            } else if (ball.x > maxX(ball)) {
                ball.x = maxX(ball);
                ball.vx = -Math.abs(ball.vx);
            }

            if (ball.y < 0) {
                ball.y = 0;
                ball.vy = Math.abs(ball.vy);
            } else if (ball.y > maxY(ball)) {
                ball.y = maxY(ball);
                ball.vy = -Math.abs(ball.vy);
            }
        }

        function separateCollidingBubbles(a, b) {
            var dx = b.x + b.radius - a.x - a.radius;
            var dy = b.y + b.radius - a.y - a.radius;
            var distance = Math.sqrt(dx * dx + dy * dy);
            var minimumDistance = a.radius + b.radius;

            if (distance >= minimumDistance) {
                return;
            }

            if (distance === 0) {
                dx = 1;
                dy = 0;
                distance = 1;
            }

            var nx = dx / distance;
            var ny = dy / distance;
            var inverseMassA = 1 / (a.radius * a.radius);
            var inverseMassB = 1 / (b.radius * b.radius);
            var inverseMassTotal = inverseMassA + inverseMassB;
            var overlap = minimumDistance - distance;

            a.x -= nx * overlap * inverseMassA / inverseMassTotal;
            a.y -= ny * overlap * inverseMassA / inverseMassTotal;
            b.x += nx * overlap * inverseMassB / inverseMassTotal;
            b.y += ny * overlap * inverseMassB / inverseMassTotal;

            var relativeVelocity = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (relativeVelocity < 0) {
                var impulse = -(1 + 0.92) * relativeVelocity / inverseMassTotal;
                a.vx -= impulse * inverseMassA * nx;
                a.vy -= impulse * inverseMassA * ny;
                b.vx += impulse * inverseMassB * nx;
                b.vy += impulse * inverseMassB * ny;
            }
        }

        function updateBounds() {
            bounds.width = container.clientWidth;
            bounds.height = container.clientHeight;

            for (var i = 0; i < balls.length; i++) {
                var ball = balls[i];
                ball.width = ball.element.offsetWidth;
                ball.height = ball.element.offsetHeight;
                ball.radius = Math.min(ball.width, ball.height) / 2;
                ball.x = Math.min(ball.x, maxX(ball));
                ball.y = Math.min(ball.y, maxY(ball));
                setPosition(ball);
            }
        }

        for (var i = 0; i < elements.length; i++) {
            var element = elements[i];
            var ball = {
                element: element,
                width: element.offsetWidth,
                height: element.offsetHeight,
                radius: Math.min(element.offsetWidth, element.offsetHeight) / 2,
                x: 0,
                y: 0,
                vx: 0,
                vy: 0,
                directionChange: 1 + Math.random() * 3
            };

            var placed = false;
            for (var attempt = 0; attempt < 100 && !placed; attempt++) {
                ball.x = Math.random() * maxX(ball);
                ball.y = Math.random() * maxY(ball);
                placed = true;

                for (var j = 0; j < balls.length; j++) {
                    var other = balls[j];
                    var dx = ball.x + ball.radius - other.x - other.radius;
                    var dy = ball.y + ball.radius - other.y - other.radius;
                    var clearance = ball.radius + other.radius + 18;
                    if (dx * dx + dy * dy < clearance * clearance) {
                        placed = false;
                        break;
                    }
                }
            }

            var angle = Math.random() * Math.PI * 2;
            var speed = 34 + Math.random() * 38;
            ball.vx = Math.cos(angle) * speed;
            ball.vy = Math.sin(angle) * speed;
            setPosition(ball);
            balls.push(ball);
        }

        window.addEventListener('resize', updateBounds);
        if (reducedMotion) {
            return;
        }

        var previousTime = 0;
        function animate(time) {
            if (!previousTime) {
                previousTime = time;
            }
            var delta = Math.min((time - previousTime) / 1000, 0.04);
            previousTime = time;

            for (var i = 0; i < balls.length; i++) {
                var ball = balls[i];
                ball.directionChange -= delta;
                if (ball.directionChange <= 0) {
                    var speed = Math.max(34, Math.min(72, Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy) + (Math.random() - 0.5) * 18));
                    var angle = Math.atan2(ball.vy, ball.vx) + (Math.random() - 0.5) * 1.4;
                    ball.vx = Math.cos(angle) * speed;
                    ball.vy = Math.sin(angle) * speed;
                    ball.directionChange = 1.5 + Math.random() * 3;
                }

                ball.x += ball.vx * delta;
                ball.y += ball.vy * delta;
                keepInside(ball);
            }

            for (var pass = 0; pass < 2; pass++) {
                for (var a = 0; a < balls.length; a++) {
                    for (var b = a + 1; b < balls.length; b++) {
                        separateCollidingBubbles(balls[a], balls[b]);
                    }
                }
            }

            for (var j = 0; j < balls.length; j++) {
                keepInside(balls[j]);
                setPosition(balls[j]);
            }

            window.requestAnimationFrame(animate);
        }

        window.requestAnimationFrame(animate);
    });
})();
