// ============================================================
// 遊戲啟動入口
// ============================================================
(function () {
  const App = window.App;

  // ============================================================
  // 啟動遊戲！
  // ============================================================
  function boot() {
    App.initStaticLabels();
    App.bindEvents();
    App.updateAudioButton();
    App.loadSeatsScreen();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
