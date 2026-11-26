import { createBrowserRouter, redirect } from "react-router";
import { AppShell } from "@/components/shell";
import { Splash, Onboarding } from "@/features/entry";
import { Home } from "@/features/home";
import { Mission } from "@/features/mission";
import { Rides } from "@/features/rides";
import { Earnings } from "@/features/earnings";
import { Profile, EditProfile } from "@/features/profile";
import { Verification } from "@/features/verification";
import { Program } from "@/features/program";
import { ProgramDetail } from "@/features/program-detail";
import { SettingsPage } from "@/features/settings";
import { Help } from "@/features/help";
import { About } from "@/features/about";

export const router = createBrowserRouter([
  { path: "/", Component: Splash },
  { path: "/onboarding", Component: Onboarding },
  {
    Component: AppShell,
    children: [
      { path: "/home", Component: Home },
      { path: "/mission", Component: Mission },
      { path: "/rides", Component: Rides },
      { path: "/earnings", Component: Earnings },
      { path: "/profile", Component: Profile },
      { path: "/profile/edit", Component: EditProfile },
      { path: "/verification", Component: Verification },
      { path: "/program", Component: Program },
      { path: "/program/:partnerId", Component: ProgramDetail },
      { path: "/settings", Component: SettingsPage },
      { path: "/help", Component: Help },
      { path: "/about", Component: About },
    ],
  },
  { path: "*", loader: () => redirect("/home") },
]);
