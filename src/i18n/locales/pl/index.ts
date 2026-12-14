import type { TranslationShape } from "../../types";
import type { EnglishTranslation } from "../en";
import common from "./common";
import home from "./home";
import auth from "./auth";
import dashboard from "./dashboard";
import settings from "./settings";
import profile from "./profile";
import cv from "./cv";
import spaces from "./spaces";
import spaceAccess from "./spaceAccess";
import mailbox from "./mailbox";
import users from "./users";
import appConfig from "./appConfig";
import hangfire from "./hangfire";
import aiModel from "./aiModel";

const pl: TranslationShape<EnglishTranslation> = {
  common,
  home,
  auth,
  dashboard,
  settings,
  profile,
  cv,
  spaces,
  spaceAccess,
  mailbox,
  users,
  appConfig,
  hangfire,
  aiModel,
};

export default pl;
