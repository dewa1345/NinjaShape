/** SN-10: webcam stream lifecycle. No microphone or video upload. */
export class Camera {
  constructor() {
    this.video = document.createElement("video");
    this.video.autoplay = true;
    this.video.muted = true;
    this.video.playsInline = true;
    this.stream = null;
    this.session = 0;
  }

  async start(onDisconnect = () => {}) {
    this.stop();
    const session = this.session;

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
        "Open the game using localhost or HTTPS to use the camera.",
      );
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        aspectRatio: { ideal: 16 / 9 },
        width: { ideal: 960 },
        height: { ideal: 540 },
        frameRate: { ideal: 30 },
        facingMode: "user",
      },
    });

    if (session !== this.session) {
      stream.getTracks().forEach((track) => track.stop());
      throw new Error("Camera start was cancelled.");
    }

    this.stream = stream;
    for (const track of stream.getVideoTracks()) {
      track.onended = () => {
        if (session === this.session)
          onDisconnect(new Error("Camera disconnected."));
      };
    }
    this.video.srcObject = stream;

    try {
      await this.video.play();
      if (session !== this.session)
        throw new Error("Camera start was cancelled.");
      return this.video;
    } catch (error) {
      if (session === this.session) this.stop();
      throw error;
    }
  }

  stop() {
    this.session++;
    for (const track of this.stream?.getTracks() ?? []) {
      track.onended = null;
      track.stop();
    }
    this.stream = null;
    this.video.pause();
    this.video.srcObject = null;
  }
}
