import { ask } from "./presentation/input.ts";
import { renderMenu, runChoice } from "./presentation/menu.ts";
import { errorMessage } from "./presentation/output.ts";
import { loadConfig } from "./storage/configStorage.ts";
import { cyan, red } from "./utils/colors.ts";

async function main(): Promise<void> {
  const config = await loadConfig();

  let running = true;
  while (running) {
    console.clear();
    console.log(renderMenu(config));
    const choice = ask(cyan("  Selecciona una opción: "));
    running = await runChoice(choice, config);
  }
}

main().catch((error) => {
  console.error(`\n  ${red(errorMessage(error))}`);
  process.exitCode = 1;
});
