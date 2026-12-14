declare module "mapshaper" {
  const mapshaper: {
    applyCommands(
      commands: string,
      input: Record<string, import("geojson").FeatureCollection>,
    ): Promise<Record<string, string>>;
  };
  export default mapshaper;
}
