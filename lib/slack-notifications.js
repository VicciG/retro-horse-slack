const notifyUserEphemerally = async ({ client, channelId, logger, text, userId }) => {
  try {
    await client.chat.postEphemeral({
      channel: channelId,
      user: userId,
      text,
    });
    return true;
  } catch (error) {
    logger.error(error);
    return false;
  }
};

export { notifyUserEphemerally };
