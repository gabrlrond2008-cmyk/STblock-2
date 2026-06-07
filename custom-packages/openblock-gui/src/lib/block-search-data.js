var BLOCK_SEARCH_DATA = [
    // ── MOTION ─────────────────────────────────────────
    {section: 'Movimiento', text: 'mover {N} pasos', opcode: 'motion_movesteps', keywords: ['avanzar', 'caminar', 'desplazar']},
    {section: 'Movimiento', text: 'girar {grados} grados', opcode: 'motion_turnright', keywords: ['rotar', 'derecha']},
    {section: 'Movimiento', text: 'girar {grados} grados (izquierda)', opcode: 'motion_turnleft', keywords: ['rotar', 'izquierda']},
    {section: 'Movimiento', text: 'apuntar en dirección {dirección}', opcode: 'motion_pointindirection', keywords: ['direccion']},
    {section: 'Movimiento', text: 'apuntar hacia {objeto}', opcode: 'motion_pointtowards'},
    {section: 'Movimiento', text: 'ir a posición aleatoria / {objeto}', opcode: 'motion_goto_menu', keywords: ['saltar']},
    {section: 'Movimiento', text: 'ir a x:{x} y:{y}', opcode: 'motion_gotoxy', keywords: ['posicion']},
    {section: 'Movimiento', text: 'ir hacia {objeto}', opcode: 'motion_goto'},
    {section: 'Movimiento', text: 'deslizar {segs} segs a x:{x} y:{y}', opcode: 'motion_glidesecstoxy', keywords: ['suavemente']},
    {section: 'Movimiento', text: 'deslizar {segs} segs hacia {objeto}', opcode: 'motion_glideto'},
    {section: 'Movimiento', text: 'cambiar x por {valor}', opcode: 'motion_changexby'},
    {section: 'Movimiento', text: 'fijar x a {valor}', opcode: 'motion_setx'},
    {section: 'Movimiento', text: 'cambiar y por {valor}', opcode: 'motion_changeyby'},
    {section: 'Movimiento', text: 'fijar y a {valor}', opcode: 'motion_sety'},
    {section: 'Movimiento', text: 'rebotar si está tocando un borde', opcode: 'motion_ifonedgebounce', keywords: ['borde']},
    {section: 'Movimiento', text: 'fijar estilo de rotación', opcode: 'motion_setrotationstyle'},
    {section: 'Movimiento', text: 'posición x del objeto', opcode: 'motion_xposition'},
    {section: 'Movimiento', text: 'posición y del objeto', opcode: 'motion_yposition'},
    {section: 'Movimiento', text: 'dirección del objeto', opcode: 'motion_direction'},

    // ── LOOKS ──────────────────────────────────────────
    {section: 'Apariencia', text: 'decir {mensaje} por {segs} segundos', opcode: 'looks_sayforsecs'},
    {section: 'Apariencia', text: 'decir {mensaje}', opcode: 'looks_say'},
    {section: 'Apariencia', text: 'pensar {mensaje} por {segs} segundos', opcode: 'looks_thinkforsecs'},
    {section: 'Apariencia', text: 'pensar {mensaje}', opcode: 'looks_think'},
    {section: 'Apariencia', text: 'mostrar', opcode: 'looks_show', keywords: ['aparecer']},
    {section: 'Apariencia', text: 'esconder', opcode: 'looks_hide', keywords: ['ocultar']},
    {section: 'Apariencia', text: 'cambiar efecto {efecto} por {valor}', opcode: 'looks_changeeffectby', keywords: ['color']},
    {section: 'Apariencia', text: 'fijar efecto {efecto} a {valor}', opcode: 'looks_seteffectto'},
    {section: 'Apariencia', text: 'quitar efectos gráficos', opcode: 'looks_cleargraphiceffects'},
    {section: 'Apariencia', text: 'cambiar tamaño por {valor}', opcode: 'looks_changesizeby'},
    {section: 'Apariencia', text: 'fijar tamaño a {valor}', opcode: 'looks_setsizeto'},
    {section: 'Apariencia', text: 'tamaño del objeto', opcode: 'looks_size'},
    {section: 'Apariencia', text: 'cambiar disfraz a {disfraz}', opcode: 'looks_switchcostumeto', keywords: ['vestuario', 'disfraz']},
    {section: 'Apariencia', text: 'siguiente disfraz', opcode: 'looks_nextcostume'},
    {section: 'Apariencia', text: 'cambiar fondo a {fondo}', opcode: 'looks_switchbackdropto'},
    {section: 'Apariencia', text: 'siguiente fondo', opcode: 'looks_nextbackdrop'},

    // ── SOUND ──────────────────────────────────────────
    {section: 'Sonido', text: 'tocar sonido {sonido}', opcode: 'sound_play', keywords: ['reproducir', 'musica']},
    {section: 'Sonido', text: 'tocar sonido {sonido} y esperar', opcode: 'sound_playuntildone'},
    {section: 'Sonido', text: 'detener todos los sonidos', opcode: 'sound_stopallsounds', keywords: ['silencio', 'parar']},
    {section: 'Sonido', text: 'cambiar efecto {efecto} por {valor}', opcode: 'sound_changeeffectby'},
    {section: 'Sonido', text: 'fijar volumen a {valor}', opcode: 'sound_setvolumeto'},
    {section: 'Sonido', text: 'cambiar volumen por {valor}', opcode: 'sound_changevolumeby'},
    {section: 'Sonido', text: 'volumen del sonido', opcode: 'sound_volume'},

    // ── EVENTS ─────────────────────────────────────────
    {section: 'Eventos', text: 'al presionar bandera verde', opcode: 'event_whenflagclicked', keywords: ['bandera', 'inicio', 'empezar']},
    {section: 'Eventos', text: 'al presionar tecla {tecla}', opcode: 'event_whenkeypressed'},
    {section: 'Eventos', text: 'al hacer clic en este objeto', opcode: 'event_whenthisspriteclicked'},
    {section: 'Eventos', text: 'al hacer clic en escenario', opcode: 'event_whenstageclicked'},
    {section: 'Eventos', text: 'al recibir mensaje {mensaje}', opcode: 'event_whenbroadcastreceived'},
    {section: 'Eventos', text: 'enviar mensaje {mensaje}', opcode: 'event_broadcast'},
    {section: 'Eventos', text: 'enviar mensaje {mensaje} y esperar', opcode: 'event_broadcastandwait'},

    // ── CONTROL ────────────────────────────────────────
    {section: 'Control', text: 'esperar {segs} segundos', opcode: 'control_wait', keywords: ['esperar', 'pausa']},
    {section: 'Control', text: 'repetir {veces} veces', opcode: 'control_repeat', keywords: ['bucle', 'para']},
    {section: 'Control', text: 'por siempre', opcode: 'control_forever', keywords: ['bucle', 'infinito', 'siempre']},
    {section: 'Control', text: 'si {condición} entonces', opcode: 'control_if', keywords: ['condicion']},
    {section: 'Control', text: 'si {condición} entonces / si no', opcode: 'control_if_else', keywords: ['sino']},
    {section: 'Control', text: 'esperar hasta que {condición}', opcode: 'control_wait_until'},
    {section: 'Control', text: 'repetir hasta que {condición}', opcode: 'control_repeat_until', keywords: ['hasta']},
    {section: 'Control', text: 'mientras {condición}', opcode: 'control_while', keywords: ['bucle']},
    {section: 'Control', text: 'detener {opción}', opcode: 'control_stop', keywords: ['parar']},
    {section: 'Control', text: 'detener todos', opcode: 'control_stop'},
    {section: 'Control', text: 'crear clon de {objeto}', opcode: 'control_create_clone_of', keywords: ['clon']},
    {section: 'Control', text: 'al comenzar como clon', opcode: 'control_start_as_clone'},
    {section: 'Control', text: 'eliminar este clon', opcode: 'control_delete_this_clone'},

    // ── SENSING ────────────────────────────────────────
    {section: 'Sensores', text: '¿tocando {objeto}?', opcode: 'sensing_touchingobject'},
    {section: 'Sensores', text: '¿tocando color {color}?', opcode: 'sensing_touchingcolor'},
    {section: 'Sensores', text: 'distancia a {objeto}', opcode: 'sensing_distanceto'},
    {section: 'Sensores', text: 'preguntar {pregunta} y esperar', opcode: 'sensing_askandwait'},
    {section: 'Sensores', text: 'respuesta', opcode: 'sensing_answer', keywords: ['responder']},
    {section: 'Sensores', text: '¿tecla {tecla} presionada?', opcode: 'sensing_keypressed'},
    {section: 'Sensores', text: '¿ratón presionado?', opcode: 'sensing_mousedown'},
    {section: 'Sensores', text: 'posición x del ratón', opcode: 'sensing_mousex'},
    {section: 'Sensores', text: 'posición y del ratón', opcode: 'sensing_mousey'},
    {section: 'Sensores', text: 'volumen del sonido', opcode: 'sensing_loudness'},
    {section: 'Sensores', text: 'cronómetro', opcode: 'sensing_timer', keywords: ['tiempo', 'reloj']},
    {section: 'Sensores', text: 'reiniciar cronómetro', opcode: 'sensing_resettimer'},
    {section: 'Sensores', text: 'año / mes / día / hora actual', opcode: 'sensing_current', keywords: ['reloj', 'fecha', 'tiempo']},
    {section: 'Sensores', text: 'días desde 2000', opcode: 'sensing_dayssince2000'},

    // ── OPERATORS ──────────────────────────────────────
    {section: 'Operadores', text: '{a} + {b} (suma)', opcode: 'operator_add', keywords: ['sumar', 'mas']},
    {section: 'Operadores', text: '{a} - {b} (resta)', opcode: 'operator_subtract', keywords: ['restar', 'menos']},
    {section: 'Operadores', text: '{a} × {b} (multiplicación)', opcode: 'operator_multiply', keywords: ['multiplicar', 'por']},
    {section: 'Operadores', text: '{a} ÷ {b} (división)', opcode: 'operator_divide', keywords: ['dividir', 'entre']},
    {section: 'Operadores', text: 'número aleatorio entre {a} y {b}', opcode: 'operator_random', keywords: ['azar', 'aleatorio']},
    {section: 'Operadores', text: '{a} < {b} (menor que)', opcode: 'operator_lt', keywords: ['comparar', 'menor']},
    {section: 'Operadores', text: '{a} = {b} (igual que)', opcode: 'operator_equals', keywords: ['comparar', 'igual']},
    {section: 'Operadores', text: '{a} > {b} (mayor que)', opcode: 'operator_gt', keywords: ['comparar', 'mayor']},
    {section: 'Operadores', text: '{a} y {b} (AND)', opcode: 'operator_and', keywords: ['verdadero', 'falso', 'ambos']},
    {section: 'Operadores', text: '{a} o {b} (OR)', opcode: 'operator_or'},
    {section: 'Operadores', text: 'no {condición} (NOT)', opcode: 'operator_not'},
    {section: 'Operadores', text: 'unir {a} y {b}', opcode: 'operator_join', keywords: ['concatenar', 'texto']},
    {section: 'Operadores', text: 'letra {pos} de {texto}', opcode: 'operator_letter_of'},
    {section: 'Operadores', text: 'longitud de {texto}', opcode: 'operator_length'},
    {section: 'Operadores', text: '{texto} contiene {sub}?', opcode: 'operator_contains'},
    {section: 'Operadores', text: '{a} módulo {b} (resto)', opcode: 'operator_mod'},
    {section: 'Operadores', text: 'redondear {número}', opcode: 'operator_round'},

    // ── VARIABLES ──────────────────────────────────────
    {section: 'Variables', text: 'fijar {variable} a {valor}', opcode: 'data_setvariableto'},
    {section: 'Variables', text: 'cambiar {variable} por {valor}', opcode: 'data_changevariableby', keywords: ['sumar', 'incrementar']},
    {section: 'Variables', text: 'mostrar variable {variable}', opcode: 'data_showvariable'},
    {section: 'Variables', text: 'esconder variable {variable}', opcode: 'data_hidevariable'},
    {section: 'Variables', text: 'añadir {cosa} a {lista}', opcode: 'data_addtolist'},
    {section: 'Variables', text: 'eliminar {pos} de {lista}', opcode: 'data_deleteoflist'},
    {section: 'Variables', text: 'insertar {cosa} en {pos} de {lista}', opcode: 'data_insertatlist'},
    {section: 'Variables', text: 'longitud de {lista}', opcode: 'data_lengthoflist'},
    {section: 'Variables', text: '{lista} contiene {cosa}?', opcode: 'data_listcontainsitem'},

    // ── PROCEDURES ─────────────────────────────────────
    {section: 'Mis Bloques', text: 'definir {nombre}', opcode: 'procedures_definition', keywords: ['funcion', 'bloque', 'nuevo']},
    {section: 'Mis Bloques', text: 'llamar {nombre}', opcode: 'procedures_call'},

    // ── ARDUINO - PINES ────────────────────────────────
    {section: 'Arduino Pines', text: 'configurar pin {pin} como {modo}', opcode: 'arduino_pinMode', keywords: ['entrada', 'salida', 'modo', 'terminal']},
    {section: 'Arduino Pines', text: 'escribir digital pin {pin} valor {valor}', opcode: 'arduino_digitalWrite', keywords: ['digital', 'encender', 'apagar', 'led', 'alto', 'bajo', 'rele']},
    {section: 'Arduino Pines', text: 'escribir PWM pin {pin} valor {valor}', opcode: 'arduino_analogWrite', keywords: ['analogico', 'pwm']},
    {section: 'Arduino Pines', text: 'leer digital pin {pin}', opcode: 'arduino_digitalRead', keywords: ['digital', 'leer', 'boton']},
    {section: 'Arduino Pines', text: 'leer analógico pin {pin}', opcode: 'arduino_analogRead', keywords: ['analogico', 'leer']},
    {section: 'Arduino Pines', text: 'adjuntar servo en pin {pin}', opcode: 'arduino_servo_write', keywords: ['servo']},
    {section: 'Arduino Pines', text: 'leer servo pin {pin}', opcode: 'arduino_servo_read'},

    // ── SENSORES ARDUINO ───────────────────────────────
    {section: 'Arduino Sensores', text: 'leer ultrasonido trigger {trig} echo {echo}', opcode: 'arduino_ultrasonic_read', keywords: ['distancia', 'ultrasonido']},
    {section: 'Arduino Sensores', text: 'leer temperatura pin {pin}', opcode: 'arduino_temperature_read', keywords: ['temperatura']},
    {section: 'Arduino Sensores', text: 'leer humedad pin {pin}', opcode: 'arduino_dht_read', keywords: ['humedad', 'dht']},
    {section: 'Arduino Sensores', text: '¿botón {pin} presionado?', opcode: 'arduino_button_pressed', keywords: ['pulsador', 'interruptor']},

    // ── MOTORES ARDUINO ────────────────────────────────
    {section: 'Arduino Motores', text: 'encender motor DC pin {pin} velocidad {vel}', opcode: 'arduino_dcmotor_run', keywords: ['dc', 'corriente', 'velocidad']},
    {section: 'Arduino Motores', text: 'detener motor DC pin {pin}', opcode: 'arduino_dcmotor_stop'},
    {section: 'Arduino Motores', text: 'mover motor paso a paso {pasos} pasos', opcode: 'arduino_stepper_move', keywords: ['stepper', 'paso']},
    {section: 'Arduino Motores', text: 'detener motor paso a paso', opcode: 'arduino_stepper_stop'},
    {section: 'Arduino Motores', text: 'encender motor en pin {pin}', opcode: 'arduino_motor_run'},
    {section: 'Arduino Motores', text: 'detener motor en pin {pin}', opcode: 'arduino_motor_stop'},

    // ── PANTALLA / LCD ─────────────────────────────────
    {section: 'Arduino Pantalla', text: 'LCD imprimir {texto}', opcode: 'arduino_lcd_print', keywords: ['pantalla', 'lcd', 'escribir', 'mostrar']},
    {section: 'Arduino Pantalla', text: 'LCD posicionar cursor fila {fil} col {col}', opcode: 'arduino_lcd_setcursor'},
    {section: 'Arduino Pantalla', text: 'iniciar LED matrix', opcode: 'arduino_neopixel_init', keywords: ['neopixel', 'rgb', 'leds']},

    // ── COMUNICACION ───────────────────────────────────
    {section: 'Arduino Comunicación', text: 'conectar WiFi SSID {ssid} pass {pass}', opcode: 'esp8266_wifi_connect', keywords: ['wifi', 'internet']},
    {section: 'Arduino Comunicación', text: 'HTTP GET {url}', opcode: 'esp8266_http_get'},
    {section: 'Arduino Comunicación', text: 'iniciar Bluetooth', opcode: 'hc05_bt_init', keywords: ['bluetooth']},
    {section: 'Arduino Comunicación', text: 'enviar Bluetooth {dato}', opcode: 'hc05_bt_send'},
    {section: 'Arduino Comunicación', text: 'enviar IR {codigo}', opcode: 'ir_remote_send', keywords: ['infrarrojo', 'mando']},
    {section: 'Arduino Comunicación', text: 'recibir IR', opcode: 'ir_remote_receive'},

    // ── ARDUINO SERIAL ─────────────────────────────────
    {section: 'Arduino Serie', text: 'iniciar serie velocidad {baud}', opcode: 'serialBegin', keywords: ['serial', 'usb']},
    {section: 'Arduino Serie', text: 'imprimir serie {dato}', opcode: 'serialPrint'},
    {section: 'Arduino Serie', text: 'serie disponible', opcode: 'serialAvailable'},
    {section: 'Arduino Serie', text: 'leer byte serie', opcode: 'serialReadAByte'},

    // ── STBOARD MOTORES ────────────────────────────────
    {section: 'STBoard Motores', text: 'configurar motores', opcode: 'configurarMotores', keywords: ['iniciar motores']},
    {section: 'STBoard Motores', text: 'definir dirección motor A1 {dir} A2 {dir2}', opcode: 'definirDireccionMotorA1'},
    {section: 'STBoard Motores', text: 'definir velocidad motor {vel}', opcode: 'definirVelocidadMotor'},
    {section: 'STBoard Motores', text: 'avanzar motor', opcode: 'avanzarMotor', keywords: ['mover', 'adelante']},
    {section: 'STBoard Motores', text: 'retroceder motor', opcode: 'retrocederMotor', keywords: ['atras']},
    {section: 'STBoard Motores', text: 'avanzar motor por {tiempo} ms', opcode: 'avanzarMotorPorTiempo'},
    {section: 'STBoard Motores', text: 'avanzar motor por {dist} cm', opcode: 'avanzarMotorPorDistancia'},
    {section: 'STBoard Motores', text: 'girar motor', opcode: 'girarMotor', keywords: ['rotar', 'curva']},
    {section: 'STBoard Motores', text: 'detener motor', opcode: 'detenerMotor', keywords: ['parar', 'stop']},
    {section: 'STBoard Motores', text: 'velocidad actual del motor', opcode: 'velocidadActualMotor'},
    {section: 'STBoard Motores', text: 'distancia recorrida del motor', opcode: 'distanciaRecorridaMotor'},
    {section: 'STBoard Motores', text: 'reiniciar distancia del motor', opcode: 'reiniciarDistanciaMotor'},
    {section: 'STBoard Motores', text: '¿motor en movimiento?', opcode: 'motorEnMovimiento'},
    {section: 'STBoard Motores', text: 'leer encoder del motor', opcode: 'encoderMotor'},

    // ── STBOARD GIROSCOPIO ──────────────────────────────
    {section: 'STBoard Giroscopio', text: 'configurar giroscopio', opcode: 'configurarGiroscopio', keywords: ['gyro']},
    {section: 'STBoard Giroscopio', text: 'calibrar giroscopio', opcode: 'calibrarGiroscopio'},
    {section: 'STBoard Giroscopio', text: 'leer ángulo del giroscopio', opcode: 'leerGiroscopio'},
    {section: 'STBoard Giroscopio', text: 'girar con giroscopio {ángulo} grados', opcode: 'girarConGiroscopio'},
    {section: 'STBoard Giroscopio', text: '¿tarjeta agitada?', opcode: 'tarjetaAgitada'},
    {section: 'STBoard Giroscopio', text: '¿tarjeta inclinada?', opcode: 'tarjetaInclinada'},

    // ── STBOARD BOTONES ────────────────────────────────
    {section: 'STBoard Botones', text: 'leer botón {botón}', opcode: 'leerBoton'},
    {section: 'STBoard Botones', text: '¿botón presionado?', opcode: 'botonPresionado', keywords: ['pulsador']},
    {section: 'STBoard Botones', text: 'esperar hasta botón presionado', opcode: 'esperarHastaBotonPresionado'},
    {section: 'STBoard Botones', text: 'contador de botón', opcode: 'contadorBoton'},

    // ── STBOARD INFRARROJO ─────────────────────────────
    {section: 'STBoard Infrarrojo', text: 'leer receptor infrarrojo', opcode: 'leerReceptorInfrarrojo', keywords: ['ir', 'mando']},
    {section: 'STBoard Infrarrojo', text: '¿señal infrarroja detectada?', opcode: 'senalInfrarrojaDetectada'},
    {section: 'STBoard Infrarrojo', text: 'encender emisor infrarrojo', opcode: 'encenderEmisorInfrarrojo'},
    {section: 'STBoard Infrarrojo', text: 'apagar emisor infrarrojo', opcode: 'apagarEmisorInfrarrojo'},

    // ── STBOARD BUZZER ─────────────────────────────────
    {section: 'STBoard Buzzer', text: 'encender buzzer', opcode: 'encenderBuzzer', keywords: ['zumbador', 'sonido']},
    {section: 'STBoard Buzzer', text: 'apagar buzzer', opcode: 'apagarBuzzer'},
    {section: 'STBoard Buzzer', text: 'tocar tono {frec} Hz', opcode: 'tocarTonoBuzzer', keywords: ['nota', 'melodia']},

    // ── STBOARD LUZ ────────────────────────────────────
    {section: 'STBoard Luz', text: 'leer nivel de luz', opcode: 'leerLuzRaw', keywords: ['fotoresistencia', 'luminosidad']},
    {section: 'STBoard Luz', text: 'porcentaje de luz', opcode: 'porcentajeLuz'},
    {section: 'STBoard Luz', text: '¿hay mucha luz?', opcode: 'hayMuchaLuz'},
    {section: 'STBoard Luz', text: '¿hay poca luz?', opcode: 'hayPocaLuz'},

    // ── STBOARD TEMPERATURA ────────────────────────────
    {section: 'STBoard Temperatura', text: 'leer temperatura raw', opcode: 'leerTemperaturaRaw'},
    {section: 'STBoard Temperatura', text: 'temperatura en °C', opcode: 'temperaturaCelsius', keywords: ['celsius']},
    {section: 'STBoard Temperatura', text: '¿hace calor?', opcode: 'haceCalor'},
    {section: 'STBoard Temperatura', text: '¿hace frío?', opcode: 'haceFrio'},

    // ── STBOARD MICROFONO ──────────────────────────────
    {section: 'STBoard Micrófono', text: 'calibrar micrófono', opcode: 'calibrarMicrofono'},
    {section: 'STBoard Micrófono', text: 'nivel de sonido', opcode: 'nivelSonido', keywords: ['volumen', 'audio']},
    {section: 'STBoard Micrófono', text: '¿hay sonido fuerte?', opcode: 'haySonidoFuerte'},
    {section: 'STBoard Micrófono', text: '¿hay poco sonido?', opcode: 'hayPocoSonido'},

    // ── STBOARD BLUETOOTH ──────────────────────────────
    {section: 'STBoard Bluetooth', text: 'iniciar bluetooth', opcode: 'iniciarBluetooth', keywords: ['bt']},
    {section: 'STBoard Bluetooth', text: 'enviar texto bluetooth {texto}', opcode: 'enviarTextoBluetooth'},
    {section: 'STBoard Bluetooth', text: 'enviar línea bluetooth {linea}', opcode: 'enviarLineaBluetooth'},
    {section: 'STBoard Bluetooth', text: 'leer byte bluetooth', opcode: 'leerByteBluetooth'},
    {section: 'STBoard Bluetooth', text: 'leer texto bluetooth', opcode: 'leerTextoBluetooth'},

    // ── STBOARD MATRIZ LED ─────────────────────────────
    {section: 'STBoard Matriz LED', text: 'iniciar matriz LED', opcode: 'iniciarMatrizLed'},
    {section: 'STBoard Matriz LED', text: 'encender matriz LED', opcode: 'encenderMatrizLed'},
    {section: 'STBoard Matriz LED', text: 'apagar matriz LED', opcode: 'apagarMatrizLed'},
    {section: 'STBoard Matriz LED', text: 'brillo de matriz {brillo}', opcode: 'brilloMatrizLed'},
    {section: 'STBoard Matriz LED', text: 'mostrar patrón en matriz', opcode: 'mostrarPatronMatrizLed'},
    {section: 'STBoard Matriz LED', text: 'mostrar carácter {char} en matriz', opcode: 'mostrarCaracterMatrizLed'},
    {section: 'STBoard Matriz LED', text: 'mostrar texto {texto} en matriz', opcode: 'mostrarTextoMatrizLed'},

    // ── STBOARD OLED ───────────────────────────────────
    {section: 'STBoard OLED', text: 'iniciar pantalla OLED', opcode: 'iniciarPantallaOled'},
    {section: 'STBoard OLED', text: 'limpiar pantalla OLED', opcode: 'limpiarPantallaOled'},
    {section: 'STBoard OLED', text: 'imprimir {texto} en OLED', opcode: 'imprimirOled', keywords: ['mostrar', 'escribir']},
    {section: 'STBoard OLED', text: 'dibujar línea en OLED', opcode: 'dibujarLineaOled'},
    {section: 'STBoard OLED', text: 'dibujar círculo en OLED', opcode: 'dibujarCirculoOled'},
    {section: 'STBoard OLED', text: 'dibujar rectángulo en OLED', opcode: 'dibujarRectanguloOled'},

    // ── ARDUINO I2C / SPI ──────────────────────────────
    {section: 'Arduino I2C/SPI', text: 'iniciar I2C', opcode: 'i2cBegin', keywords: ['comunicacion']},
    {section: 'Arduino I2C/SPI', text: 'escanear I2C', opcode: 'i2cScan'},
    {section: 'Arduino I2C/SPI', text: 'iniciar SPI', opcode: 'spiBegin'},
    {section: 'Arduino I2C/SPI', text: 'transferir SPI {dato}', opcode: 'spiTransfer'},
    {section: 'Arduino I2C/SPI', text: 'transferir array SPI', opcode: 'spiTransferArray'},

    // ── ARDUINO MATEMATICAS ────────────────────────────
    {section: 'Arduino Matemáticas', text: 'potencia {base}^{exp}', opcode: 'mathPow'},
    {section: 'Arduino Matemáticas', text: 'raíz cuadrada de {n}', opcode: 'mathSqrt'},
    {section: 'Arduino Matemáticas', text: 'valor absoluto de {n}', opcode: 'mathAbs'},
    {section: 'Arduino Matemáticas', text: 'redondear {n} a {dec} decimales', opcode: 'mathRoundDecimals'},
    {section: 'Arduino Matemáticas', text: 'número aleatorio entre {a} y {b}', opcode: 'mathRandom'},
    {section: 'Arduino Matemáticas', text: 'suma de array {arr}', opcode: 'mathArraySum'},
    {section: 'Arduino Matemáticas', text: 'promedio de array {arr}', opcode: 'mathArrayAverage'},

    // ── ARDUINO ARRAYS ─────────────────────────────────
    {section: 'Arduino Arrays', text: 'declarar array {nombre} tamaño {tam}', opcode: 'arrayDeclare'},
    {section: 'Arduino Arrays', text: 'obtener de array {arr} índice {idx}', opcode: 'arrayGet'},
    {section: 'Arduino Arrays', text: 'fijar en array {arr} índice {idx} a {val}', opcode: 'arraySet'},
    {section: 'Arduino Arrays', text: 'longitud de array {arr}', opcode: 'arrayLength'},
    {section: 'Arduino Arrays', text: 'añadir a array {arr} valor {val}', opcode: 'arrayPush'},
    {section: 'Arduino Arrays', text: 'eliminar de array {arr} índice {idx}', opcode: 'arrayRemove'},

    // ── ARDUINO TEXTO ──────────────────────────────────
    {section: 'Arduino Texto', text: 'longitud de texto {txt}', opcode: 'textLength'},
    {section: 'Arduino Texto', text: 'caracter en {txt} posición {pos}', opcode: 'textCharAt'},
    {section: 'Arduino Texto', text: 'subcadena de {txt} desde {a} hasta {b}', opcode: 'textSubstring'},
    {section: 'Arduino Texto', text: '{txt} a mayúsculas/minúsculas', opcode: 'textCase'},
    {section: 'Arduino Texto', text: 'reemplazar {buscado} por {remp} en {txt}', opcode: 'textReplace'},

    // ── ARDUINO SD CARD ────────────────────────────────
    {section: 'Arduino SD', text: 'iniciar tarjeta SD', opcode: 'sdBegin', keywords: ['microsd']},
    {section: 'Arduino SD', text: 'abrir archivo {nom}', opcode: 'sdOpen'},
    {section: 'Arduino SD', text: 'escribir {txt} en archivo', opcode: 'sdWrite'},
    {section: 'Arduino SD', text: 'leer línea de archivo', opcode: 'sdReadLine'},
    {section: 'Arduino SD', text: 'eliminar archivo {nom}', opcode: 'sdRemove'},
];

module.exports = BLOCK_SEARCH_DATA;
