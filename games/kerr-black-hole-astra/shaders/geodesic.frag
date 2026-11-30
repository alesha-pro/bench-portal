#version 300 es
precision highp float;
in vec2 uv;
layout(location=0) out vec4 diskHits;
layout(location=1) out vec4 celestial;
uniform vec2 extent;
uniform float halfField, spin, inclination, observerRadius;
uniform int maxSteps;
const float roll = 0.13;


vec2 rotate(vec2 p, float a) {
    float c = cos(a), s = sin(a);
    return vec2(c*p.x - s*p.y, s*p.x + c*p.y);
}

void main() {
    vec2 screen = (uv - 0.5) * 2.0 * extent / extent.y * halfField;
    vec2 impact = rotate(screen, -roll) / sqrt(1.0 + dot(screen,screen)/(observerRadius*observerRadius));
    float alpha = impact.x, beta = impact.y;
    float si = sin(inclination), ci = cos(inclination);
    float a2 = spin * spin;
    float xi = -alpha * si;
    float eta = beta*beta + (alpha*alpha - a2)*ci*ci;
    float k = eta + (xi-spin)*(xi-spin);
    float ell2 = eta + xi*xi;
    float b = max(3.0, length(impact));
    float invB2 = 1.0/(b*b);
    float horizon = 1.0 + sqrt(1.0-a2);
    float u = 1.0/observerRadius;

    // Kerr potentials follow Gralla and Lupsasca, Phys. Rev. D 101, 044031.
    // Separate the Kerr null Hamiltonian in Mino time. Using u=1/r
    // makes radial turning points regular and a distant observer inexpensive.
    vec3 radial = vec3(a2-ell2, 3.0*k, -2.0*a2*eta) * invB2;
    float du = sqrt(max(0.0, 1.0 + u*u*(a2-ell2 + u*(2.0*k-a2*eta*u))))/b;
    vec3 n = vec3(si, 0.0, ci);
    vec3 dn = vec3(-beta*ci, alpha, beta*si)/b;
    // The angular unit vector avoids the coordinate singularity at the poles.
    // Frame dragging is a separate rotation about the spin axis.
    float twist = 0.0, phase = 0.0;
    const float h = 0.065;
    float radialForce = u * (radial.x + u*(radial.y + u*radial.z));
    vec3 force = (-(ell2+2.0*a2*n.z*n.z)*n + vec3(0,0,a2*n.z))*invB2;
    du += 0.5*h*radialForce;
    dn += 0.5*h*force;
    diskHits = vec4(0);
    int hits = 0;
    bool escaped = false;

    for (int i=0; i<224; i++) {
        if (i >= maxSteps) break;
        float nextU = u + h*du;
        vec3 nextN = n + h*dn;
        float midU = (u+nextU)*0.5;
        float drag = -spin*midU*(2.0-spin*xi*midU) /
                     (b*max(0.002, 1.0-2.0*midU+a2*midU*midU));
        float nextTwist = twist + h*drag;
        if (n.z*nextN.z <= 0.0 && hits < 2) {
            float fraction = n.z/(n.z-nextN.z);
            float r = 1.0/mix(u, nextU, fraction);
            if (r > horizon && r < 35.0) {
                vec2 plane = normalize(mix(n.xy, nextN.xy, fraction));
                vec2 hit = r * rotate(plane, mix(twist,nextTwist,fraction));
                if (hits == 0) diskHits.xy = hit;
                else diskHits.zw = hit;
                hits++;
            }
        }
        phase += h;
        if (nextU <= 0.0) {
            float fraction = u/(u-nextU);
            n = normalize(mix(n,nextN,fraction));
            twist = mix(twist,nextTwist,fraction);
            escaped = true;
            break;
        }
        if (nextU*horizon >= 1.0) break;
        u = nextU;
        n = nextN;
        twist = nextTwist;
        du += h*u*(radial.x + u*(radial.y + u*radial.z));
        dn += h*invB2*(-(ell2+2.0*a2*n.z*n.z)*n + vec3(0,0,a2*n.z));
    }
    celestial = vec4(escaped ? vec3(rotate(n.xy,twist),n.z) : vec3(0), phase);
}
