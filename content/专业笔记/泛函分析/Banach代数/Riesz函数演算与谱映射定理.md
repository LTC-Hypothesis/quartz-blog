以下$X$为非零复含幺Banach代数，$\|1\|=1$。固定$x\in X$，沿用[[Banach代数的基本性质与谱#^b112510|谱与预解式]]的记号，将$z1-x$简记为$z-x$，$R_x(z)=(z-x)^{-1}$。

# 预解式的展开与估计

由[[Banach代数的基本性质与谱#^b112505|Neumann级数]]，当$|z|>\|x\|$时，
$$
R_x(z)=\frac1z\left(1-\frac{x}{z}\right)^{-1}
=\sum_{n=0}^{\infty}\frac{x^n}{z^{n+1}}
$$
实际上，这个展开在$|z|>r(x)$时仍然成立。令$F(w)=(1-wx)^{-1}$。当$w\ne0$且$|w|<1/r(x)$时，$1/w\in\rho(x)$，故
$$
F(w)=\frac1wR_x\left(\frac1w\right)
$$
解析。在$w=0$附近，由Neumann级数，$F(w)=\sum_{n=0}^{\infty}x^nw^n$。因此$F$在整个圆盘$|w|<1/r(x)$内解析，由Taylor展开的唯一性，其Taylor系数就是$x^n$。这里约定$r(x)=0$时圆盘为整个$\mathbb C$。令$w=1/z$，即得上述预解式的展开。由收敛半径公式，也得到[[Banach代数的基本性质与谱#^b112513|谱半径公式]]中用到的估计
$$
\limsup_{n\to\infty}\|x^n\|^{1/n}\le r(x)
$$
另一方面，$\lambda\in\sigma(x)$推出$\lambda^n\in\sigma(x^n)$，故$|\lambda|\le\|x^n\|^{1/n}$。对$\lambda$取上确界，再对$n$取下极限，得到$r(x)\le\liminf_{n\to\infty}\|x^n\|^{1/n}$。两边合起来即为谱半径公式。

![[谱的范数界与谱半径.svg|604]]

在图示的环带$r(x)<|z|\le\|x\|$上，预解式仍有上述展开。

>[!proposition] 预解点到谱的距离与预解式恒等式
>若$z\in\rho(x)$，则
>$$
>\text{dist}(z,\sigma(x))\ge\frac1{\|R_x(z)\|}
>$$
>若$z,w\in\rho(x)$，则
>$$
>R_x(z)-R_x(w)=(w-z)R_x(z)R_x(w)
>$$

^b120101

**Proof**

若$|w-z|<1/\|R_x(z)\|$，则$\|(w-z)R_x(z)\|<1$。由Neumann级数，
$$
w-x=(z-x)\bigl(1+(w-z)R_x(z)\bigr)
$$
可逆。因此以$z$为中心、$1/\|R_x(z)\|$为半径的开球包含在$\rho(x)$中，得到距离估计。

![[预解点到谱的距离估计.svg|622]]

对$z,w\in\rho(x)$，直接计算
$$
\begin{aligned}
R_x(z)-R_x(w)
&=R_x(z)\bigl((w-x)-(z-x)\bigr)R_x(w)\\
&=(w-z)R_x(z)R_x(w)
\end{aligned}
$$

**QED**

# Riesz函数演算

对矩阵$A\in M_n(\mathbb C)$和多项式$p(z)=a_0+a_1z+\cdots+a_mz^m$，有
$$
p(A)=a_0I+a_1A+\cdots+a_mA^m
$$
在线性微分方程中还会遇到矩阵指数$e^A=\sum_{k=0}^{\infty}A^k/k!$。一般地，给定$x\in X$及解析函数$f$，在什么条件下可以定义$f(x)\in X$？

## 幂级数情形

>[!proposition] 将代数中的元素代入幂级数
>设$f(z)=\sum_{n=0}^{\infty}a_nz^n$的收敛半径为$R$。若$r(x)<R$，则
>$$
>f(x)=\sum_{n=0}^{\infty}a_nx^n,\quad x^0=1
>$$
>在$X$中绝对收敛。

^b120102

**Proof**

取$r(x)<s<R$。由谱半径公式，存在$N$，使得$n\ge N$时$\|x^n\|^{1/n}<s$。于是
$$
\sum_{n=N}^{\infty}\|a_nx^n\|
\le\sum_{n=N}^{\infty}|a_n|s^n<\infty
$$
由$X$完备，级数在$X$中收敛。

**QED**

由绝对收敛，两个这样的级数可以作Cauchy乘积，故$(fg)(x)=f(x)g(x)$。矩阵的$e^A,\sin A,\cos A$都属于这种情形。对于$\sqrt z,\log z$，则要在$\sigma(A)$的某个开邻域上选定解析分支，才可用下面的演算定义相应的矩阵函数。

## 谱的邻域上的解析函数

记$\text{Hol}(x)$为在$\sigma(x)$的某个开邻域上解析的复值函数全体。只要两个函数在谱的某个开邻域上相同，就将它们视为同一个元素。加法与乘法在公共邻域上定义。

>[!def] Riesz函数演算
>设$f$在开集$U\supseteq\sigma(x)$上解析。取有界开集$V$使得$\sigma(x)\subseteq V$且$\overline V\subseteq U$，其边界$\Gamma=\partial V$由有限条分段光滑的闭曲线组成，按$V$的正向取向。定义
>$$
>f(x)=\frac1{2\pi i}\int_\Gamma f(z)(z-x)^{-1}\,dz
>$$

^b120103

边界可以有多个分量，此时沿各分量分别积分再相加，外边界逆时针、内边界顺时针。因为$f(z)R_x(z)$在$U\setminus\sigma(x)$内解析，由Cauchy积分定理，积分与围道的选取无关。具体地，可在两组围道所围开集的交内再取一组围住谱的围道，分别与原来的两组比较。

![[Riesz积分围道的分量与取向.svg|735]]

左图将谱的两个分量记为$\sigma_1,\sigma_2$。沿任一条围道的箭头行进，区域$V$始终在左手侧。

>[!thm] Riesz函数演算的性质
>映射$f\mapsto f(x)$是从$\text{Hol}(x)$到$X$的含幺代数同态。即对$\alpha,\beta\in\mathbb C$，
>$$
>(\alpha f+\beta g)(x)=\alpha f(x)+\beta g(x),\quad
>(fg)(x)=f(x)g(x)
>$$
>常值函数$1$对应于单位元$1$，恒等函数$\iota(z)=z$对应于$x$。若$f$在$0$处的幂级数展开在半径$R>r(x)$的圆盘内表示$f$，则积分定义与幂级数定义一致。

^b120104

**Proof**

线性性由积分的线性性直接得到。下面证明乘法性。在$f,g$的公共解析邻域内取内、外两组正向围道$\Gamma=\partial V_1,\Lambda=\partial V_2$，使得$\sigma(x)\subseteq V_1$，$\overline{V_1}\subseteq V_2$。分别沿$\Gamma,\Lambda$计算$f(x),g(x)$。由[[#^b120101|预解式恒等式]]，
$$
R_x(z)R_x(w)=\frac{R_x(z)-R_x(w)}{w-z},
\quad z\in\Gamma,\quad w\in\Lambda
$$
所以
$$
\begin{aligned}
(2\pi i)^2 f(x)g(x)
={}&\int_\Gamma f(z)R_x(z)
       \left(\int_\Lambda\frac{g(w)}{w-z}\,dw\right)dz\\
&-\int_\Lambda g(w)R_x(w)
       \left(\int_\Gamma\frac{f(z)}{w-z}\,dz\right)dw
\end{aligned}
$$
![[Riesz乘法公式的两层围道.svg|735]]

两组围道不相交，被积函数在围道上连续，可以交换积分次序。对$z\in\Gamma$，有$z\in V_2$，由Cauchy积分公式，第一个括号等于$2\pi i\,g(z)$。对$w\in\Lambda$，有$w\notin\overline{V_1}$，第二个括号为$0$。因此
$$
f(x)g(x)=\frac1{2\pi i}\int_\Gamma f(z)g(z)R_x(z)\,dz=(fg)(x)
$$

再设$f(z)=\sum_{n=0}^{\infty}a_nz^n$，取$r(x)<s<R$。预解式的展开在$|z|=s$上一致收敛，可以逐项积分。由[[Banach代数的基本性质与谱#^b112511|Cauchy系数公式]]，
$$
\frac1{2\pi i}\int_{|z|=s} f(z)R_x(z)\,dz
=\sum_{n=0}^{\infty}x^n
  \frac1{2\pi i}\int_{|z|=s}\frac{f(z)}{z^{n+1}}\,dz
=\sum_{n=0}^{\infty}a_nx^n
$$
特别地，取$f(z)=1$得到单位元$1$，取$f(z)=z$得到$x$，取$f(z)=z^k$得到$x^k$。

**QED**

# 谱映射定理

>[!thm] 谱映射定理
>若$f\in\text{Hol}(x)$，则
>$$
>\sigma(f(x))=f(\sigma(x))
>=\{f(\lambda):\lambda\in\sigma(x)\}
>$$

^b120105

**Proof**

先证$f(\sigma(x))\subseteq\sigma(f(x))$。取$\lambda\in\sigma(x)$，令$\mu=f(\lambda)$。函数
$$
g(z)=\frac{f(z)-f(\lambda)}{z-\lambda}
$$
在$z=\lambda$处补上$g(\lambda)=f'(\lambda)$后仍解析。于是$f(z)-\mu=(z-\lambda)g(z)$，由函数演算的乘法性，
$$
f(x)-\mu1=(x-\lambda1)g(x)=g(x)(x-\lambda1)
$$
如果左端可逆，由[[Banach代数的基本性质与谱#^b112504|可交换因子的乘积可逆的条件]]，$x-\lambda1$也可逆，与$\lambda\in\sigma(x)$矛盾。故$\mu\in\sigma(f(x))$。

反过来，取$\mu\notin f(\sigma(x))$。在$f$的定义域中，$f(z)\ne\mu$的点构成包含$\sigma(x)$的开集，故$h(z)=1/(f(z)-\mu)$属于$\text{Hol}(x)$。由乘法性，
$$
(f(x)-\mu1)h(x)=h(x)(f(x)-\mu1)=1
$$
故$\mu\notin\sigma(f(x))$。两个包含关系合在一起，得到结论。

**QED**

>[!note] 幂级数情形中的零点分解
>当$f$在圆盘$|z|<R$内由幂级数给出时，$\mu\notin f(\sigma(x))$只保证$f-\mu$在谱上无零点，它在圆盘内仍可能有零点。

![[谱外零点与幂级数圆盘.svg|611]]

取$r(x)<s<R$。因为$f-\mu$不恒为零，它在$|z|\le s$内只有有限个零点，按重数记为$z_1,\ldots,z_k$。将这些零点提出，
$$
f(z)-\mu=(z-z_1)\cdots(z-z_k)g(z)
$$
则$g$在$|z|<R$内解析，并且在$|z|\le s$内无零点。因此$g$与$1/g$在$0$处的幂级数收敛半径都大于$r(x)$，由$(g\cdot(1/g))(x)=1$知$g(x)$可逆。又每个$z_j\notin\sigma(x)$，故
$$
f(x)-\mu1=(x-z_1\,1)\cdots(x-z_k\,1)g(x)
$$
是可逆元的乘积。这也给出了幂级数情形下的反向包含。

这里的谱均在同一个Banach代数中计算。若改在含同一单位元的闭子代数中计算，参见[[谱对所在代数的依赖]]。

