async function openBrowserStorage(namespace) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("analytics:" + namespace, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("meta");
      request.result.createObjectStore("queue", { keyPath: "event_id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  function transaction(store, fn) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, "readwrite");
      const result = fn(tx.objectStore(store));
      tx.oncomplete = () => resolve(result?.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  const device = await new Promise((resolve, reject) => {
    const tx = db.transaction("meta", "readwrite");
    const store = tx.objectStore("meta");
    const request = store.get("device");
    let id;
    request.onsuccess = () => {
      id = request.result ?? crypto.randomUUID();
      if (!request.result) store.put(id, "device");
    };
    tx.oncomplete = () => resolve(id);
    tx.onabort = () => reject(tx.error);
  });
  return {
    deviceId: () => device,
    append: (event) => transaction("queue", (store) => store.add(event)),
    peek: (count) =>
      transaction("queue", (store) => store.getAll(undefined, count)),
    remove: (ids) =>
      transaction("queue", (store) => {
        for (const id of ids) store.delete(id);
      }),
  };
}
