//! Filter foto myphoto, dikompilasi ke WebAssembly.
//! Build: rustc --target wasm32-unknown-unknown -O -C strip=symbols --crate-type=cdylib rust/filter.rs -o public/filter.wasm

/// Pesan memori untuk piksel RGBA yang dikirim dari JavaScript.
#[no_mangle]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut buf = Vec::<u8>::with_capacity(len);
    let ptr = buf.as_mut_ptr();
    std::mem::forget(buf);
    ptr
}

#[no_mangle]
pub unsafe extern "C" fn dealloc(ptr: *mut u8, len: usize) {
    drop(Vec::from_raw_parts(ptr, 0, len));
}

/// mode: 1 = hitam putih, 2 = sepia, 3 = vintage, 4 = dingin
#[no_mangle]
pub unsafe extern "C" fn apply(ptr: *mut u8, len: usize, mode: u32) {
    let px = std::slice::from_raw_parts_mut(ptr, len);
    for p in px.chunks_exact_mut(4) {
        let (r, g, b) = (p[0] as f32, p[1] as f32, p[2] as f32);
        let y = 0.299 * r + 0.587 * g + 0.114 * b;
        let c = (y - 128.0) * 1.12 + 132.0; // kontras ala photobooth
        let (nr, ng, nb) = match mode {
            1 => (c, c, c),
            2 => (c * 1.08, c * 0.94, c * 0.76),
            3 => (r * 0.9 + 34.0, g * 0.86 + 26.0, b * 0.74 + 30.0),
            4 => (r * 0.9, g * 1.0 + 4.0, b * 1.12 + 10.0),
            _ => (r, g, b),
        };
        p[0] = nr.clamp(0.0, 255.0) as u8;
        p[1] = ng.clamp(0.0, 255.0) as u8;
        p[2] = nb.clamp(0.0, 255.0) as u8;
    }
}
