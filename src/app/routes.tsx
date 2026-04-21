import { createBrowserRouter } from "react-router";
import { MapCreationFlow } from "./components/MapCreationFlow";
import { MappedSpace } from "./components/MappedSpace";
import { NavigationScreen } from "./components/NavigationScreen";
import { HomeScreen } from "./components/HomeScreen";
import { FriendsScreen } from "./components/FriendsScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { FriendMapScreen } from "./components/FriendMapScreen";
import { FriendProfileScreen } from "./components/FriendProfileScreen";
import { AnalyticsScreen } from "./components/AnalyticsScreen";
import { BusinessAddSpace } from "./components/BusinessAddSpace";
import { BusinessUploadBlueprint } from "./components/BusinessUploadBlueprint";
import { BusinessLidarScan } from "./components/BusinessLidarScan";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: HomeScreen,
  },
  {
    path: "/map-creation",
    Component: MapCreationFlow,
  },
  {
    path: "/map",
    Component: MappedSpace,
  },
  {
    path: "/navigate",
    Component: NavigationScreen,
  },
  {
    path: "/friends",
    Component: FriendsScreen,
  },
  {
    path: "/friend-map",
    Component: FriendMapScreen,
  },
  {
    path: "/friend-profile/:friendId",
    Component: FriendProfileScreen,
  },
  {
    path: "/profile",
    Component: ProfileScreen,
  },
  {
    path: "/analytics",
    Component: AnalyticsScreen,
  },
  {
    path: "/business/add-space",
    Component: BusinessAddSpace,
  },
  {
    path: "/business/upload",
    Component: BusinessUploadBlueprint,
  },
  {
    path: "/business/scan",
    Component: BusinessLidarScan,
  },
]);