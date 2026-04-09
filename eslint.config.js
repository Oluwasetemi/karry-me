import setemiojo from "@setemiojo/eslint-config";

export default setemiojo(
  {
    react: true,
    typescript: true,
  },
  {
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
);
