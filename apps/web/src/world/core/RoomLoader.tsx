import { Asset } from "./Asset";

type RoomLoaderProps = {
  /** `scene.setting.roomTemplate`, e.g. "apartment-living". */
  roomTemplate: string;
};

/** Renders the room for a scene's `setting.roomTemplate` key. */
export function RoomLoader({ roomTemplate }: RoomLoaderProps) {
  return <Asset assetKey={roomTemplate} />;
}
