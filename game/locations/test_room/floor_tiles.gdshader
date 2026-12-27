shader_type spatial;
// Plain one-metre tiles, so you can see how fast you are moving.

uniform vec3 tile_color : source_color = vec3(0.62, 0.55, 0.46);
uniform vec3 line_color : source_color = vec3(0.42, 0.36, 0.30);

varying vec3 world_pos;

void vertex() {
	world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 to_line = 0.5 - abs(fract(world_pos.xz) - 0.5);
	vec2 blur = fwidth(world_pos.xz);
	vec2 tile = smoothstep(vec2(0.012), vec2(0.012) + blur, to_line);
	ALBEDO = mix(line_color, tile_color, min(tile.x, tile.y));
	ROUGHNESS = 0.9;
}
