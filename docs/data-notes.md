# Cliopatria year conventions

The [README field dictionary](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/README.md#data-description) and the [paper](https://doi.org/10.1038/s41597-025-04516-9) (Data Records, [Table 2](https://www.nature.com/articles/s41597-025-04516-9/tables/2) and accompanying text) specify negative integers for BCE, positive integers for CE and inclusive FromYear and ToYear bounds. Neither defines zero or specifies an astronomical offset.

In the [pinned GeoJSON archive](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip), five rows end at zero and none start there. Honil keeps those bounds intact. We display −1 as 1 BCE and step directly to 1 CE. Thus the last selectable year of those five rows is −1. The URL uses signed years and treats zero as invalid.
