import { resetDemo } from "./reset";
import { seedDemo } from "./seed";

async function main() {
  await resetDemo();
  await seedDemo();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
