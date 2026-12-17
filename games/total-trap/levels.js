export const LEVELS = [
        // ==================== CAPÍTULO 1: EL PISO MIENTE (1–10) ====================
        {
          name: 'Bienvenido',
          hint: 'Llegá a la puerta dorada. ¿Todo tranquilo por acá?',
          spawn: { x: 70, y: 400 }, door: { x: 855, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 460, h: 100 },
            { x: 460, y: 440, w: 125, h: 100, trap: 'fall', triggerX: 415 },
            { x: 585, y: 440, w: 375, h: 100 }
          ]
        },
        {
          name: 'Pincho Tímido',
          hint: 'Un pasillo inocente... hasta que te acercás demasiado.',
          spawn: { x: 65, y: 400 }, door: { x: 860, y: 382 },
          platforms: [{ x: 0, y: 440, w: 960, h: 100 }],
          spikes: [
            { x: 375, y: 414, w: 34, h: 26, hidden: true, triggerDist: 95 },
            { x: 655, y: 414, w: 34, h: 26, hidden: true, triggerDist: 95 }
          ]
        },
        {
          name: 'Puerta Fugitiva',
          hint: 'A veces la meta se asusta cuando llegás.',
          spawn: { x: 70, y: 400 }, door: { x: 635, y: 382, fleeX: 555, targetX: 865 },
          platforms: [
            { x: 0, y: 440, w: 690, h: 100 },
            { x: 690, y: 440, w: 110, h: 100, trap: 'fall', triggerX: 650 },
            { x: 800, y: 440, w: 160, h: 100 }
          ],
          spikes: [{ x: 305, y: 414, w: 34, h: 26 }]
        },
        {
          name: 'Doble Engaño',
          hint: 'Saltá el pozo, pero ojo dónde aterrizás.',
          spawn: { x: 65, y: 400 }, door: { x: 865, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 260, h: 100 },
            { x: 375, y: 440, w: 95, h: 100, trap: 'crumble', delay: 0.25 },
            { x: 470, y: 440, w: 140, h: 100 },
            { x: 610, y: 440, w: 105, h: 100, trap: 'fall', triggerX: 555 },
            { x: 715, y: 440, w: 245, h: 100 }
          ],
          spikes: [{ x: 760, y: 414, w: 34, h: 26, hidden: true, triggerDist: 85 }]
        },
        {
          name: 'Techo Pesado',
          hint: 'Amasá el paso: hacelo caer y después pasá tranquilo.',
          spawn: { x: 65, y: 400 }, door: { x: 865, y: 382 },
          platforms: [{ x: 0, y: 440, w: 960, h: 100 }],
          crushers: [
            { x: 320, y: 120, w: 90, h: 90, triggerX: 245, floorY: 350 },
            { x: 600, y: 120, w: 90, h: 90, triggerX: 525, floorY: 350 }
          ],
          spikes: [{ x: 480, y: 414, w: 34, h: 26 }]
        },
        {
          name: 'Salto Corto',
          hint: 'Tres pozos seguidos... pero el segundo se agranda solo.',
          spawn: { x: 55, y: 400 }, door: { x: 870, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 185, h: 100 },
            { x: 280, y: 440, w: 125, h: 100 },
            { x: 405, y: 440, w: 80, h: 100, trap: 'fall', triggerX: 355 },
            { x: 535, y: 440, w: 135, h: 100 },
            { x: 765, y: 440, w: 195, h: 100 }
          ],
          spikes: [{ x: 585, y: 414, w: 32, h: 26, hidden: true, triggerDist: 80 }]
        },
        {
          name: 'La Llave Trampa',
          hint: 'Agarrá la llave dorada para abrir la puerta... y salí rápido.',
          spawn: { x: 65, y: 400 }, door: { x: 855, y: 382 },
          key: { x: 470, y: 310 },
          platforms: [
            { x: 0, y: 440, w: 960, h: 100 },
            { x: 410, y: 360, w: 130, h: 22, trap: 'crumble', delay: 0.35 }
          ],
          spikes: [
            { x: 320, y: 414, w: 34, h: 26 },
            { x: 620, y: 414, w: 34, h: 26, hidden: true, triggerDist: 90 },
            { x: 765, y: 414, w: 32, h: 26, hidden: true, triggerDist: 80 }
          ]
        },
        {
          name: 'Escalón Traidor',
          hint: 'Subí por los escalones, pero uno es de cartón.',
          spawn: { x: 60, y: 400 }, door: { x: 855, y: 202 },
          platforms: [
            { x: 0, y: 440, w: 220, h: 100 },
            { x: 260, y: 390, w: 110, h: 150 },
            { x: 410, y: 340, w: 105, h: 24, trap: 'crumble', delay: 0.28 },
            { x: 560, y: 295, w: 115, h: 245 },
            { x: 730, y: 260, w: 230, h: 280 }
          ],
          spikes: [{ x: 775, y: 234, w: 32, h: 26, hidden: true, triggerDist: 85 }]
        },
        {
          name: 'Emboscada en Puerta',
          hint: 'Cuando llegues casi al final, mirá hacia arriba.',
          spawn: { x: 65, y: 400 }, door: { x: 855, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 360, h: 100 },
            { x: 465, y: 440, w: 495, h: 100 }
          ],
          crushers: [
            { x: 730, y: 110, w: 92, h: 90, triggerX: 660, floorY: 350 }
          ],
          spikes: [
            { x: 245, y: 414, w: 32, h: 26, hidden: true, triggerDist: 85 },
            { x: 575, y: 414, w: 34, h: 26 }
          ]
        },
        {
          name: 'Examen Cap. 1',
          hint: 'Llave, piso que cae y puerta fugitiva. ¡Cierre del Capítulo 1!',
          spawn: { x: 60, y: 400 }, door: { x: 685, y: 382, fleeX: 615, targetX: 870 },
          key: { x: 350, y: 320 },
          platforms: [
            { x: 0, y: 440, w: 460, h: 100 },
            { x: 460, y: 440, w: 100, h: 100, trap: 'fall', triggerX: 415 },
            { x: 560, y: 440, w: 170, h: 100 },
            { x: 730, y: 440, w: 90, h: 100, trap: 'fall', triggerX: 695 },
            { x: 820, y: 440, w: 140, h: 100 },
            { x: 300, y: 365, w: 105, h: 22 }
          ],
          spikes: [{ x: 605, y: 414, w: 32, h: 26, hidden: true, triggerDist: 80 }]
        },

        // ==================== CAPÍTULO 2: GRAVEDAD TRAIDORA (11–20) ====================
        {
          name: 'Escalera Falsa',
          hint: 'No te quedes a admirar el paisaje en las plataformas.',
          spawn: { x: 65, y: 400 }, door: { x: 850, y: 202 },
          platforms: [
            { x: 0, y: 440, w: 210, h: 100 },
            { x: 260, y: 385, w: 110, h: 24, trap: 'crumble', delay: 0.34 },
            { x: 420, y: 325, w: 110, h: 24, trap: 'crumble', delay: 0.26 },
            { x: 580, y: 270, w: 110, h: 24, trap: 'crumble', delay: 0.30 },
            { x: 750, y: 260, w: 210, h: 280 }
          ],
          spikes: [{ x: 780, y: 234, w: 32, h: 26, hidden: true, triggerDist: 80 }]
        },
        {
          name: 'Salto de Fe',
          hint: 'El puente existe... pero solo cuando te animás a saltar.',
          spawn: { x: 65, y: 400 }, door: { x: 855, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 200, h: 100 },
            { x: 250, y: 440, w: 120, h: 26, invisible: true },
            { x: 430, y: 400, w: 120, h: 26, invisible: true },
            { x: 610, y: 440, w: 115, h: 26, invisible: true },
            { x: 775, y: 440, w: 185, h: 100 }
          ],
          spikes: [{ x: 800, y: 414, w: 32, h: 26, hidden: true, triggerDist: 75 }]
        },
        {
          name: 'El Perseguidor',
          hint: '¡Corré! La pared con pinchos no negocia.',
          spawn: { x: 155, y: 400 }, door: { x: 870, y: 382 },
          chaser: { x: -40, speed: 175 },
          platforms: [
            { x: 0, y: 440, w: 420, h: 100 },
            { x: 525, y: 440, w: 435, h: 100 }
          ],
          spikes: [
            { x: 310, y: 414, w: 34, h: 26 },
            { x: 650, y: 414, w: 34, h: 26, hidden: true, triggerDist: 105 },
            { x: 790, y: 414, w: 34, h: 26 }
          ]
        },
        {
          name: 'Puerta Doble',
          hint: 'Una puerta te salva. La otra se ríe de vos.',
          spawn: { x: 65, y: 400 }, door: { x: 845, y: 212 },
          fakeDoor: { x: 845, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 960, h: 100 },
            { x: 420, y: 365, w: 110, h: 22 },
            { x: 585, y: 300, w: 110, h: 22 },
            { x: 755, y: 270, w: 180, h: 24 }
          ],
          spikes: [{ x: 280, y: 414, w: 34, h: 26 }]
        },
        {
          name: 'Gravedad Loca',
          hint: 'En la zona violeta saltás más alto... ¡ojo con el techo!',
          spawn: { x: 65, y: 400 }, door: { x: 865, y: 382 },
          lowGravZone: { x: 250, w: 430 },
          platforms: [
            { x: 0, y: 440, w: 290, h: 100 },
            { x: 430, y: 440, w: 110, h: 100 },
            { x: 690, y: 440, w: 270, h: 100 },
            { x: 240, y: 120, w: 450, h: 36 }
          ],
          spikes: [
            { x: 280, y: 156, w: 380, h: 24, down: true },
            { x: 760, y: 414, w: 34, h: 26, hidden: true, triggerDist: 85 }
          ]
        },
        {
          name: 'Vuelo Lunar',
          hint: 'Aprovechá la gravedad baja para agarrar la llave en el aire.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          lowGravZone: { x: 180, w: 580 },
          key: { x: 470, y: 240 },
          platforms: [
            { x: 0, y: 440, w: 230, h: 100 },
            { x: 350, y: 420, w: 110, h: 24, trap: 'crumble', delay: 0.35 },
            { x: 560, y: 420, w: 110, h: 24 },
            { x: 760, y: 440, w: 200, h: 100 }
          ],
          spikes: [
            { x: 600, y: 394, w: 30, h: 26, hidden: true, triggerDist: 80 }
          ]
        },
        {
          name: 'Fantasmas del Abismo',
          hint: 'Alterná entre plataformas visibles y ocultas sin frenar.',
          spawn: { x: 60, y: 400 }, door: { x: 860, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 170, h: 100 },
            { x: 225, y: 410, w: 100, h: 24, invisible: true },
            { x: 380, y: 380, w: 100, h: 24, trap: 'crumble', delay: 0.3 },
            { x: 535, y: 410, w: 100, h: 24, invisible: true },
            { x: 695, y: 440, w: 265, h: 100 }
          ],
          crushers: [{ x: 740, y: 110, w: 80, h: 85, triggerX: 685, floorY: 355 }]
        },
        {
          name: 'Carrera Lunar',
          hint: 'Pared perseguidora + baja gravedad: controlá los saltos.',
          spawn: { x: 150, y: 400 }, door: { x: 870, y: 382 },
          chaser: { x: -45, speed: 165 },
          lowGravZone: { x: 300, w: 400 },
          platforms: [
            { x: 0, y: 440, w: 360, h: 100 },
            { x: 485, y: 440, w: 140, h: 100 },
            { x: 745, y: 440, w: 215, h: 100 }
          ],
          spikes: [{ x: 535, y: 414, w: 32, h: 26 }]
        },
        {
          name: 'Puerta Arriba o Abajo',
          hint: 'La de abajo parece más cómoda... sospechá siempre.',
          spawn: { x: 60, y: 400 }, door: { x: 855, y: 192 },
          fakeDoor: { x: 855, y: 382 },
          key: { x: 480, y: 270 },
          platforms: [
            { x: 0, y: 440, w: 960, h: 100 },
            { x: 260, y: 365, w: 105, h: 22 },
            { x: 430, y: 315, w: 110, h: 22, trap: 'crumble', delay: 0.35 },
            { x: 600, y: 275, w: 105, h: 22 },
            { x: 760, y: 250, w: 180, h: 24 }
          ],
          spikes: [{ x: 635, y: 249, w: 30, h: 26, hidden: true, triggerDist: 80 }]
        },
        {
          name: 'Examen Cap. 2',
          hint: 'Puente invisible, persecución y techo traidor. ¡A fondo!',
          spawn: { x: 140, y: 400 }, door: { x: 870, y: 382 },
          chaser: { x: -50, speed: 162 },
          platforms: [
            { x: 0, y: 440, w: 280, h: 100 },
            { x: 335, y: 440, w: 115, h: 26, invisible: true },
            { x: 505, y: 440, w: 115, h: 26, trap: 'crumble', delay: 0.3 },
            { x: 680, y: 440, w: 280, h: 100 }
          ],
          spikes: [
            { x: 750, y: 414, w: 32, h: 26, hidden: true, triggerDist: 90 }
          ]
        },

        // ==================== CAPÍTULO 3: MECANISMOS SINIESTROS (21–30) ====================
        {
          name: 'Rebote Engañoso',
          hint: 'El trampolín te manda al cielo... manejá el vuelo en el aire.',
          spawn: { x: 65, y: 400 }, door: { x: 855, y: 192 },
          platforms: [
            { x: 0, y: 440, w: 420, h: 100 },
            { x: 240, y: 80, w: 200, h: 32 },
            { x: 470, y: 280, w: 160, h: 26 },
            { x: 710, y: 250, w: 250, h: 290 }
          ],
          springs: [{ x: 310, y: 422, w: 48, h: 18, power: -890 }],
          spikes: [
            { x: 280, y: 112, w: 120, h: 24, down: true },
            { x: 540, y: 254, w: 32, h: 26, hidden: true, triggerDist: 80 }
          ]
        },
        {
          name: 'Puente Dominó',
          hint: 'Cada baldosa se cae apenas la pisás. ¡No frenes!',
          spawn: { x: 55, y: 400 }, door: { x: 870, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 150, h: 100 },
            { x: 150, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 218, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 286, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 354, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 422, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 490, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 558, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 626, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 694, y: 440, w: 68, h: 32, trap: 'crumble', delay: 0.22 },
            { x: 762, y: 440, w: 198, h: 100 }
          ],
          spikes: [
            { x: 455, y: 414, w: 30, h: 26 },
            { x: 805, y: 414, w: 30, h: 26, hidden: true, triggerDist: 85 }
          ]
        },
        {
          name: 'Sierra Patrulla',
          hint: 'Dos sierras rápidas y un piso que se abre justo al final.',
          spawn: { x: 60, y: 400 }, door: { x: 870, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 690, h: 100 },
            { x: 690, y: 440, w: 105, h: 100, trap: 'fall', triggerX: 645 },
            { x: 795, y: 440, w: 165, h: 100 }
          ],
          saws: [
            { x: 260, y: 420, r: 22, minX: 200, maxX: 430, vx: 195 },
            { x: 580, y: 420, r: 22, minX: 460, maxX: 660, vx: -225 }
          ]
        },
        {
          name: 'Suelo Resbaloso',
          hint: 'Piso de hielo puro: empezá a frenar mucho antes de lo normal.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          ice: true,
          platforms: [
            { x: 0, y: 440, w: 340, h: 100 },
            { x: 450, y: 440, w: 220, h: 100 },
            { x: 760, y: 440, w: 200, h: 100 }
          ],
          spikes: [
            { x: 540, y: 414, w: 34, h: 26 },
            { x: 805, y: 414, w: 32, h: 26, hidden: true, triggerDist: 90 }
          ]
        },
        {
          name: 'Ascensor Traidor',
          hint: 'La plataforma móvil te cruza... pero saltá antes de que te aplaste.',
          spawn: { x: 60, y: 400 }, door: { x: 860, y: 262 },
          platforms: [
            { x: 0, y: 440, w: 200, h: 100 },
            { x: 750, y: 320, w: 210, h: 220 },
            { x: 250, y: 120, w: 440, h: 32 }
          ],
          movers: [{ x: 230, y: 430, w: 115, h: 24, x1: 230, y1: 430, x2: 615, y2: 260, speed: 145 }],
          spikes: [
            { x: 300, y: 152, w: 340, h: 24, down: true },
            { x: 785, y: 294, w: 30, h: 26, hidden: true, triggerDist: 80 }
          ]
        },
        {
          name: 'Láser Intermitente',
          hint: '¡Nueva trampa! Esperá a que se apague el rayo antes de cruzar.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          platforms: [{ x: 0, y: 440, w: 960, h: 100 }],
          lasers: [
            { x: 290, y1: 60, y2: 440, period: 2.2, onDur: 0.9, phase: 0 },
            { x: 500, y1: 60, y2: 440, period: 2.2, onDur: 0.9, phase: 0.7 },
            { x: 710, y1: 60, y2: 440, period: 2.2, onDur: 0.9, phase: 1.4 }
          ],
          spikes: [{ x: 600, y: 414, w: 32, h: 26, hidden: true, triggerDist: 85 }]
        },
        {
          name: 'Doble Trampolín',
          hint: 'Rebotá de plataforma en plataforma esquivando las sierras.',
          spawn: { x: 55, y: 400 }, door: { x: 865, y: 182 },
          platforms: [
            { x: 0, y: 440, w: 250, h: 100 },
            { x: 360, y: 340, w: 140, h: 24 },
            { x: 740, y: 240, w: 220, h: 300 }
          ],
          springs: [
            { x: 185, y: 422, w: 46, h: 18, power: -760 },
            { x: 430, y: 322, w: 46, h: 18, power: -780 }
          ],
          saws: [{ x: 610, y: 250, r: 22, minX: 520, maxX: 700, vx: 180 }]
        },
        {
          name: 'Hielo y Láseres',
          hint: 'Frenar sobre hielo justo antes de un láser requiere temple.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          ice: true,
          platforms: [
            { x: 0, y: 440, w: 450, h: 100 },
            { x: 555, y: 440, w: 405, h: 100 }
          ],
          lasers: [
            { x: 320, y1: 60, y2: 440, period: 2.4, onDur: 0.95, phase: 0 },
            { x: 690, y1: 60, y2: 440, period: 2.4, onDur: 0.95, phase: 1.1 }
          ]
        },
        {
          name: 'Llave en el Ascensor',
          hint: 'Agarrá la llave en el aire y no te caigas del ascensor.',
          spawn: { x: 60, y: 400 }, door: { x: 860, y: 382 },
          key: { x: 480, y: 290 },
          platforms: [
            { x: 0, y: 440, w: 190, h: 100 },
            { x: 750, y: 440, w: 210, h: 100 }
          ],
          movers: [{ x: 220, y: 400, w: 120, h: 24, x1: 220, y1: 400, x2: 605, y2: 400, speed: 170 }],
          lasers: [{ x: 480, y1: 60, y2: 390, period: 2.5, onDur: 0.9, phase: 0.5 }]
        },
        {
          name: 'Examen Cap. 3',
          hint: 'Trampolín, láser, sierra y puerta fugitiva. ¡Cierre Cap. 3!',
          spawn: { x: 60, y: 400 }, door: { x: 685, y: 242, fleeX: 625, targetX: 865 },
          platforms: [
            { x: 0, y: 440, w: 270, h: 100 },
            { x: 360, y: 300, w: 360, h: 26 },
            { x: 720, y: 300, w: 85, h: 26, trap: 'fall', triggerX: 685 },
            { x: 805, y: 300, w: 155, h: 240 }
          ],
          springs: [{ x: 205, y: 422, w: 46, h: 18, power: -780 }],
          lasers: [{ x: 520, y1: 60, y2: 300, period: 2.2, onDur: 0.85, phase: 0.2 }],
          saws: [{ x: 440, y: 280, r: 18, minX: 375, maxX: 640, vx: 185 }]
        },

        // ==================== CAPÍTULO 4: CAOS TOTAL (31–40) ====================
        {
          name: 'Controles Invertidos',
          hint: 'En la zona roja, izquierda es derecha y derecha es izquierda.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          invertZone: { x: 320, w: 410 },
          platforms: [
            { x: 0, y: 440, w: 460, h: 100 },
            { x: 575, y: 440, w: 385, h: 100 }
          ],
          spikes: [
            { x: 380, y: 414, w: 32, h: 26 },
            { x: 675, y: 414, w: 32, h: 26, hidden: true, triggerDist: 85 }
          ]
        },
        {
          name: 'Lluvia de Pinchos',
          hint: 'Los techos caen en cadena cuando pasás. ¡Buscá el ritmo!',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          platforms: [{ x: 0, y: 440, w: 960, h: 100 }],
          crushers: [
            { x: 230, y: 110, w: 72, h: 80, triggerX: 175, floorY: 360 },
            { x: 390, y: 110, w: 72, h: 80, triggerX: 335, floorY: 360 },
            { x: 550, y: 110, w: 72, h: 80, triggerX: 495, floorY: 360 },
            { x: 710, y: 110, w: 72, h: 80, triggerX: 655, floorY: 360 }
          ],
          spikes: [{ x: 810, y: 414, w: 30, h: 26, hidden: true, triggerDist: 85 }]
        },
        {
          name: 'Puerta Saltarina',
          hint: 'Cuando creés que ganaste, la puerta se muda al segundo piso.',
          spawn: { x: 65, y: 400 }, door: { x: 790, y: 382, fleeX: 700, targetX: 830, targetY: 182 },
          platforms: [
            { x: 0, y: 440, w: 960, h: 100 },
            { x: 560, y: 350, w: 120, h: 22 },
            { x: 730, y: 240, w: 190, h: 24 }
          ],
          springs: [{ x: 420, y: 422, w: 48, h: 18, power: -780 }],
          spikes: [
            { x: 260, y: 414, w: 34, h: 26 },
            { x: 755, y: 214, w: 30, h: 26, hidden: true, triggerDist: 75 }
          ]
        },
        {
          name: 'Laberinto Invisible',
          hint: 'Cada vez que saltás, las plataformas invisibles brillan un segundo.',
          spawn: { x: 60, y: 400 }, door: { x: 855, y: 242 },
          pulseInvisibleOnJump: true,
          platforms: [
            { x: 0, y: 440, w: 170, h: 100 },
            { x: 225, y: 395, w: 105, h: 24, invisible: true },
            { x: 385, y: 350, w: 105, h: 24, invisible: true },
            { x: 545, y: 305, w: 105, h: 24, invisible: true },
            { x: 710, y: 300, w: 250, h: 240 }
          ],
          saws: [{ x: 440, y: 260, r: 20, minX: 250, maxX: 640, vx: 210 }],
          spikes: [{ x: 755, y: 274, w: 32, h: 26, hidden: true, triggerDist: 85 }]
        },
        {
          name: 'Caos sobre Hielo',
          hint: 'Hielo + controles invertidos en el centro. Mente fría.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          ice: true,
          invertZone: { x: 310, w: 340 },
          platforms: [
            { x: 0, y: 440, w: 430, h: 100 },
            { x: 535, y: 440, w: 425, h: 100 }
          ],
          lasers: [{ x: 725, y1: 60, y2: 440, period: 2.3, onDur: 0.85, phase: 0.4 }]
        },
        {
          name: 'Llave Invertida',
          hint: 'Buscá la llave arriba con controles invertidos y bajá con cuidado.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          invertZone: { x: 260, w: 440 },
          key: { x: 480, y: 245 },
          platforms: [
            { x: 0, y: 440, w: 960, h: 100 },
            { x: 310, y: 365, w: 110, h: 22 },
            { x: 435, y: 295, w: 110, h: 22 },
            { x: 560, y: 365, w: 110, h: 22 }
          ],
          spikes: [
            { x: 470, y: 414, w: 34, h: 26 },
            { x: 770, y: 414, w: 32, h: 26, hidden: true, triggerDist: 85 }
          ]
        },
        {
          name: 'Dominó Láser',
          hint: 'Baldosa que cae + láseres sincronizados. ¡Timing puro!',
          spawn: { x: 55, y: 400 }, door: { x: 870, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 170, h: 100 },
            { x: 170, y: 440, w: 90, h: 30, trap: 'crumble', delay: 0.36 },
            { x: 260, y: 440, w: 90, h: 30, trap: 'crumble', delay: 0.36 },
            { x: 350, y: 440, w: 120, h: 100 },
            { x: 470, y: 440, w: 90, h: 30, trap: 'crumble', delay: 0.36 },
            { x: 560, y: 440, w: 90, h: 30, trap: 'crumble', delay: 0.36 },
            { x: 650, y: 440, w: 310, h: 100 }
          ],
          lasers: [
            { x: 410, y1: 60, y2: 440, period: 2.0, onDur: 0.75, phase: 0 },
            { x: 750, y1: 60, y2: 440, period: 2.0, onDur: 0.75, phase: 1.0 }
          ]
        },
        {
          name: 'Ascensor del Terror',
          hint: 'Dos ascensores seguidos y una puerta falsa al acecho.',
          spawn: { x: 55, y: 400 }, door: { x: 855, y: 202 },
          fakeDoor: { x: 855, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 175, h: 100 },
            { x: 740, y: 440, w: 220, h: 100 },
            { x: 740, y: 260, w: 220, h: 24 }
          ],
          movers: [
            { x: 210, y: 410, w: 105, h: 22, x1: 210, y1: 410, x2: 410, y2: 330, speed: 150 },
            { x: 495, y: 310, w: 105, h: 22, x1: 495, y1: 310, x2: 630, y2: 260, speed: 150 }
          ]
        },
        {
          name: 'Persecución Láser',
          hint: 'La pared te empuja hacia los láseres. ¡Calculá el paso!',
          spawn: { x: 145, y: 400 }, door: { x: 870, y: 382 },
          chaser: { x: -45, speed: 150 },
          platforms: [{ x: 0, y: 440, w: 960, h: 100 }],
          lasers: [
            { x: 360, y1: 60, y2: 440, period: 2.1, onDur: 0.7, phase: 0.3 },
            { x: 620, y1: 60, y2: 440, period: 2.1, onDur: 0.7, phase: 1.2 }
          ],
          spikes: [{ x: 760, y: 414, w: 32, h: 26, hidden: true, triggerDist: 90 }]
        },
        {
          name: 'Examen Cap. 4',
          hint: 'Controles invertidos, lluvia de techos y puerta saltarina.',
          spawn: { x: 60, y: 400 }, door: { x: 765, y: 382, fleeX: 690, targetX: 855, targetY: 202 },
          invertZone: { x: 240, w: 300 },
          platforms: [
            { x: 0, y: 440, w: 960, h: 100 },
            { x: 600, y: 345, w: 115, h: 22 },
            { x: 750, y: 260, w: 180, h: 24 }
          ],
          crushers: [{ x: 350, y: 110, w: 80, h: 80, triggerX: 295, floorY: 360 }],
          springs: [{ x: 545, y: 422, w: 46, h: 18, power: -760 }]
        },

        // ==================== CAPÍTULO 5: MODO PESADILLA (41–50) ====================
        {
          name: 'Pesadilla I: Abismo',
          hint: 'Pisos que caen en secuencia y una sierra que vigila la salida.',
          spawn: { x: 60, y: 400 }, door: { x: 870, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 210, h: 100 },
            { x: 210, y: 440, w: 100, h: 100, trap: 'fall', triggerX: 165 },
            { x: 310, y: 440, w: 150, h: 100 },
            { x: 460, y: 440, w: 100, h: 100, trap: 'fall', triggerX: 420 },
            { x: 560, y: 440, w: 400, h: 100 }
          ],
          saws: [{ x: 700, y: 420, r: 22, minX: 590, maxX: 820, vx: 235 }],
          spikes: [{ x: 365, y: 414, w: 30, h: 26, hidden: true, triggerDist: 85 }]
        },
        {
          name: 'Pesadilla II: Ciego',
          hint: 'Saltá para ver el camino invisible entre dos láseres.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          pulseInvisibleOnJump: true,
          platforms: [
            { x: 0, y: 440, w: 175, h: 100 },
            { x: 235, y: 410, w: 105, h: 24, invisible: true },
            { x: 405, y: 375, w: 115, h: 24, invisible: true },
            { x: 585, y: 410, w: 105, h: 24, invisible: true },
            { x: 750, y: 440, w: 210, h: 100 }
          ],
          lasers: [
            { x: 365, y1: 60, y2: 440, period: 2.2, onDur: 0.8, phase: 0 },
            { x: 550, y1: 60, y2: 440, period: 2.2, onDur: 0.8, phase: 1.0 }
          ]
        },
        {
          name: 'Pesadilla III: Rebote',
          hint: 'Llave en lo alto, techo con pinchos y trampolín traidor.',
          spawn: { x: 60, y: 400 }, door: { x: 855, y: 202 },
          key: { x: 500, y: 210 },
          platforms: [
            { x: 0, y: 440, w: 360, h: 100 },
            { x: 180, y: 70, w: 220, h: 30 },
            { x: 430, y: 280, w: 145, h: 24, trap: 'crumble', delay: 0.4 },
            { x: 700, y: 260, w: 260, h: 280 }
          ],
          springs: [{ x: 260, y: 422, w: 48, h: 18, power: -880 }],
          spikes: [
            { x: 210, y: 100, w: 150, h: 24, down: true },
            { x: 755, y: 234, w: 32, h: 26, hidden: true, triggerDist: 80 }
          ]
        },
        {
          name: 'Pesadilla IV: Hielo',
          hint: 'Hielo, sierra rápida y techo aplastante antes de la puerta.',
          spawn: { x: 60, y: 400 }, door: { x: 870, y: 382 },
          ice: true,
          platforms: [{ x: 0, y: 440, w: 960, h: 100 }],
          saws: [
            { x: 310, y: 420, r: 21, minX: 200, maxX: 460, vx: 230 },
            { x: 580, y: 420, r: 21, minX: 490, maxX: 690, vx: -210 }
          ],
          crushers: [{ x: 735, y: 110, w: 85, h: 85, triggerX: 670, floorY: 355 }]
        },
        {
          name: 'Pesadilla V: Gravedad',
          hint: 'Zona lunar + controles invertidos: tu cerebro va a pedir pausa.',
          spawn: { x: 60, y: 400 }, door: { x: 865, y: 382 },
          lowGravZone: { x: 230, w: 480 },
          invertZone: { x: 340, w: 280 },
          platforms: [
            { x: 0, y: 440, w: 280, h: 100 },
            { x: 425, y: 440, w: 120, h: 100 },
            { x: 690, y: 440, w: 270, h: 100 },
            { x: 240, y: 110, w: 460, h: 30 }
          ],
          spikes: [
            { x: 270, y: 140, w: 390, h: 24, down: true },
            { x: 765, y: 414, w: 32, h: 26, hidden: true, triggerDist: 85 }
          ]
        },
        {
          name: 'Pesadilla VI: Doble Fuga',
          hint: 'Llave obligatoria + puerta falsa + puerta que escapa.',
          spawn: { x: 60, y: 400 }, door: { x: 650, y: 202, fleeX: 590, targetX: 860 },
          fakeDoor: { x: 855, y: 382 },
          key: { x: 350, y: 315 },
          platforms: [
            { x: 0, y: 440, w: 960, h: 100 },
            { x: 295, y: 360, w: 110, h: 22 },
            { x: 460, y: 295, w: 110, h: 22 },
            { x: 610, y: 260, w: 330, h: 24 }
          ],
          spikes: [
            { x: 725, y: 234, w: 32, h: 26, hidden: true, triggerDist: 80 }
          ]
        },
        {
          name: 'Pesadilla VII: Dominó',
          hint: 'Puente dominó con pared perseguidora pisándote los talones.',
          spawn: { x: 135, y: 400 }, door: { x: 870, y: 382 },
          chaser: { x: -45, speed: 175 },
          platforms: [
            { x: 0, y: 440, w: 210, h: 100 },
            { x: 210, y: 440, w: 72, h: 30, trap: 'crumble', delay: 0.24 },
            { x: 282, y: 440, w: 72, h: 30, trap: 'crumble', delay: 0.24 },
            { x: 354, y: 440, w: 72, h: 30, trap: 'crumble', delay: 0.24 },
            { x: 426, y: 440, w: 72, h: 30, trap: 'crumble', delay: 0.24 },
            { x: 498, y: 440, w: 72, h: 30, trap: 'crumble', delay: 0.24 },
            { x: 570, y: 440, w: 72, h: 30, trap: 'crumble', delay: 0.24 },
            { x: 642, y: 440, w: 72, h: 30, trap: 'crumble', delay: 0.24 },
            { x: 714, y: 440, w: 246, h: 100 }
          ],
          spikes: [
            { x: 460, y: 414, w: 30, h: 26 },
            { x: 780, y: 414, w: 32, h: 26, hidden: true, triggerDist: 90 }
          ]
        },
        {
          name: 'Pesadilla VIII: Láseres',
          hint: 'Cuatro láseres desfasados y un piso sorpresa en el medio.',
          spawn: { x: 55, y: 400 }, door: { x: 870, y: 382 },
          platforms: [
            { x: 0, y: 440, w: 430, h: 100 },
            { x: 430, y: 440, w: 100, h: 100, trap: 'fall', triggerX: 390 },
            { x: 530, y: 440, w: 430, h: 100 }
          ],
          lasers: [
            { x: 225, y1: 60, y2: 440, period: 2.0, onDur: 0.8, phase: 0 },
            { x: 360, y1: 60, y2: 440, period: 2.0, onDur: 0.8, phase: 0.5 },
            { x: 610, y1: 60, y2: 440, period: 2.0, onDur: 0.8, phase: 1.0 },
            { x: 760, y1: 60, y2: 440, period: 2.0, onDur: 0.8, phase: 1.5 }
          ]
        },
        {
          name: 'Pesadilla IX: Ascenso',
          hint: 'Ascensor, trampolín y llave flotante antes del nivel final.',
          spawn: { x: 55, y: 400 }, door: { x: 860, y: 182 },
          key: { x: 580, y: 200 },
          platforms: [
            { x: 0, y: 440, w: 180, h: 100 },
            { x: 480, y: 320, w: 140, h: 24 },
            { x: 735, y: 240, w: 225, h: 300 }
          ],
          movers: [{ x: 215, y: 410, w: 105, h: 22, x1: 215, y1: 410, x2: 375, y2: 335, speed: 155 }],
          springs: [{ x: 555, y: 302, w: 46, h: 18, power: -760 }],
          saws: [{ x: 670, y: 245, r: 20, minX: 625, maxX: 730, vx: 165 }]
        },
        {
          name: 'Gran Final Troll',
          hint: 'Nivel 50: pared perseguidora, piso que cae, láser, sierra y puerta fugitiva. ¡Suerte!',
          spawn: { x: 140, y: 400 }, door: { x: 720, y: 382, fleeX: 655, targetX: 875 },
          chaser: { x: -50, speed: 158 },
          platforms: [
            { x: 0, y: 440, w: 350, h: 100 },
            { x: 350, y: 440, w: 100, h: 100, trap: 'fall', triggerX: 310 },
            { x: 450, y: 440, w: 270, h: 100 },
            { x: 720, y: 440, w: 95, h: 100, trap: 'fall', triggerX: 685 },
            { x: 815, y: 440, w: 145, h: 100 }
          ],
          lasers: [{ x: 485, y1: 60, y2: 440, period: 2.3, onDur: 0.72, phase: 0.6 }],
          saws: [{ x: 590, y: 420, r: 20, minX: 525, maxX: 685, vx: 195 }],
          spikes: [{ x: 255, y: 414, w: 32, h: 26, hidden: true, triggerDist: 95 }]
        }
      ];
