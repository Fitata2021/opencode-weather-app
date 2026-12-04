  #  Revisión Weather CLI
- [x] **Colores:** cyan (menú), amarillo (temp), verde/rojo (ok/error) en `src/colors.ts`.
- [ ] **AGENTS.md:** dice que index.ts es stub, pero la app ya funciona hay que actualizarlo.
- [ ] **Ciudades:** geocoding solo trae 1 resultado; nombres ambiguos pueden fallar.
- [ ] **Tests:** no existen; conviene al menos probar storage y las APIs con mocks.
- [ ] **Binario:** compila bien; revisar que ./weather guarde datos en ~/.config/weather-cli/.
- [x] **7 day forecast:** pronóstico de 7 días para todas las ciudades (opción 6).