// Programme d'essai de l'émulateur : compilé avec arduino-cli, le .hex est gardé à côté.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
  analogWrite(6, 64);
  // Timer1 : impulsion de 1 ms toutes les 20 ms sur la broche 9 (servomoteur)
  pinMode(9, OUTPUT);
  TCCR1A = _BV(COM1A1) | _BV(WGM11);
  TCCR1B = _BV(WGM13) | _BV(WGM12) | _BV(CS11);
  ICR1 = 39999;
  OCR1A = 2000;
  Serial.println("pret");
}
void loop() {
  digitalWrite(13, HIGH);
  delay(100);
  digitalWrite(13, LOW);
  delay(100);
  Serial.print(digitalRead(2));
  Serial.print(' ');
  Serial.println(analogRead(A0));
}
