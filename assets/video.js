document.querySelectorAll("[data-video]").forEach((container) => {
  const trigger = container.querySelector(".video-trigger");
  trigger.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    const player = document.createElement("iframe");
    player.title = container.dataset.title;
    player.src = "https://www.youtube-nocookie.com/embed/" +
      encodeURIComponent(container.dataset.video) + "?autoplay=1";
    player.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";

    event.preventDefault();
    trigger.replaceWith(player);
    player.focus();
  });
});
