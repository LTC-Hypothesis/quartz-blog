以下$X$为非零含幺复Banach代数，$\|1\|=1$。若对任意$x,y\in X$都有$xy=yx$，则称$X$为交换Banach代数。

# 除法Banach代数与可乘泛函

>[!thm] Gelfand-Mazur定理
>若$X$中每个非零元素都可逆，则
>$$
>X=\{\lambda1:\lambda\in\mathbb C\}
>$$
>映射$\lambda\mapsto\lambda1$给出$\mathbb C$与$X$的等距代数同构。

^b120911

**Proof**

任取$x\in X$。由[[Banach代数的基本性质与谱#^b112512|谱的非空性]]，可取$\lambda\in\sigma_X(x)$。于是$\lambda1-x$不可逆，而$X$中唯一不可逆的元素是$0$，故$x=\lambda1$。又$\|\lambda1\|=|\lambda|$，结论成立。

**QED**

下面设$X$为交换Banach代数。

>[!def] 可乘线性泛函
>设$\varphi:X\to\mathbb C$为非零复线性泛函。若对所有$x,y\in X$都有
>$$
>\varphi(xy)=\varphi(x)\varphi(y)
>$$
>则称$\varphi$为可乘线性泛函，简称可乘泛函。记$X$上所有可乘泛函组成的集合为$\Delta(X)$。

对$\varphi\in\Delta(X)$，取$x$使得$\varphi(x)\ne0$，由$\varphi(x)=\varphi(1)\varphi(x)$得$\varphi(1)=1$。若$u$可逆，则$\varphi(u)\varphi(u^{-1})=1$，故可逆元不会落入$\ker\varphi$。

>[!proposition] 可乘泛函的连续性
>若$\varphi\in\Delta(X)$，则$\varphi\in X^*$，且$\|\varphi\|=1$。

^b120912

**Proof**

若存在$x\in X$使得$|\varphi(x)|>\|x\|$，则$\|x/\varphi(x)\|<1$。由[[Banach代数的基本性质与谱#^b112505|Neumann级数]]，$1-x/\varphi(x)$可逆。但
$$
\varphi\left(1-\frac{x}{\varphi(x)}\right)
=1-\frac{\varphi(x)}{\varphi(x)}=0
$$
矛盾。故对每个$x\in X$都有$|\varphi(x)|\le\|x\|$，从而$\|\varphi\|\le1$。再取$x=1$，由$\varphi(1)=\|1\|=1$得$\|\varphi\|=1$。

**QED**

由[[Hahn-Banach定理#^h71001|Hahn-Banach定理的推论]]，$X^*$中有非零泛函。要得到一个同时满足可乘性的泛函，可以从$X$的极大理想出发。

# 极大理想与可乘泛函的对应

回顾[[Banach代数的基本性质与谱#^b112507|理想]]的定义。在交换代数$X$中，线性子空间$M$是理想，是指对$m\in M,x\in X$总有$xm\in M$。真理想中不含$1$。若$M$为真理想，且严格包含$M$的理想只有$X$，则称$M$为极大理想。

每个真理想$I$都包含在某个极大理想中。事实上，将所有包含$I$的真理想按包含关系排序。任意非空链的并仍是理想，且$1$不在并中，故它仍为真理想，给出了这条链的上界。空链以$I$为上界。由Zorn引理即得结论。

>[!thm] 极大理想与可乘泛函
>映射
>$$
>\varphi\mapsto\ker\varphi
>$$
>给出了$\Delta(X)$与$X$的全体极大理想之间的一一对应。

^b120913

**Proof**

先取$\varphi\in\Delta(X)$。由于$\varphi$线性且可乘，$\ker\varphi$为理想，又$\varphi(1)=1$，故它是真理想。若理想$N$严格包含$\ker\varphi$，则可在$N$中取$n$使$\varphi(n)\ne0$，数乘后可设$\varphi(n)=1$。对每个$x\in X$，
$$
\varphi(x-nx)=\varphi(x)-\varphi(n)\varphi(x)=0
$$
故$x-nx\in\ker\varphi\subseteq N$。又$nx\in N$，所以$x\in N$。于是$N=X$，这就说明$\ker\varphi$极大。

反过来，设$M$为极大理想。由[[Banach代数的基本性质与谱#^b112508|真理想的闭包仍为真理想]]，有$\overline M=M$。于是[[Banach代数的基本性质与谱#^b112509|商代数]]$X/M$为含幺Banach代数。任取$[x]\ne[0]$，即$x\notin M$。令
$$
N_x=xX+M=\{xy+m:y\in X,\ m\in M\}
$$
因$X$交换，$N_x$是理想，又$M\subseteq N_x$且$x=x1\in N_x\setminus M$，故极大性给出$N_x=X$。特别地，可取$y\in X,m\in M$使得$xy+m=1$。在商代数中，
$$
[x][y]=[y][x]=[1]
$$
所以$X/M$中每个非零元素都可逆。由[[#^b120911|Gelfand-Mazur定理]]，$X/M=\mathbb C[1]$。令$\delta(\lambda[1])=\lambda$，再与商映射$Q:X\to X/M$复合，得到
$$
\varphi=\delta\circ Q,\quad \varphi\in\Delta(X),\quad\ker\varphi=M
$$

最后，若$\ker\varphi=\ker\psi=M$，则对任意$x\in X$，有$x-\varphi(x)1\in M=\ker\psi$。作用$\psi$得到$\psi(x)=\varphi(x)\psi(1)=\varphi(x)$，故$\psi=\varphi$。

**QED**

因为$\{0\}$是真理想，它包含在某个极大理想中，故$\Delta(X)\ne\varnothing$。通过$\varphi\mapsto\ker\varphi$的对应，也称$\Delta(X)$为$X$的极大理想空间。

## $C[0,1]$的极大理想

>[!example] 点值泛函与极大理想
>设$X=C[0,1]$为闭区间上的复值连续函数代数。对$t\in[0,1]$，点值泛函$\delta_t(f)=f(t)$可乘，其核为
>$$
>M_t=\{f\in C[0,1]:f(t)=0\}
>$$
>$C[0,1]$的每个极大理想都等于某个$M_t$，且这个$t$唯一。

^b120914

**Proof**

由$\delta_t(1)=1$及$\delta_t(fg)=f(t)g(t)$，知$\delta_t\in\Delta(X)$。由[[#^b120913|极大理想与可乘泛函的对应]]，$M_t$为极大理想。

反过来，设$M$为极大理想。只需证明$M$中的函数有一个公共零点。否则，对每个$t\in[0,1]$，都可取$f_t\in M$使得$f_t(t)\ne0$。由连续性，存在$t$的相对开区间$U_t$使得$f_t$在$U_t$中处处非零。由[[简明拓扑学#紧致性|闭区间的紧致性]]，可从这族开覆盖中取出有限子覆盖，记为$U_j=U_{t_j}$，$1\le j\le N$。

![[公共零点证明中的有限子覆盖.svg|630]]

记$f_j=f_{t_j}$，取
$$
h=\sum_{j=1}^N f_j\overline{f_j}=\sum_{j=1}^N|f_j|^2
$$
每项都在$M$中，因为$f_j\in M$而$\overline{f_j}\in C[0,1]$。任取$s\in[0,1]$，至少有一个$j$使得$s\in U_j$，故$|f_j(s)|^2>0$。于是$h$在整个区间上严格为正，$1/h$连续，得到$1=h(1/h)\in M$，矛盾。

因此存在$t$使得$M$中的所有函数都在$t$处取零，即$M\subseteq M_t$，由$M$极大得$M=M_t$。若$s\ne t$，函数$u\mapsto u-t$属于$M_t$而不属于$M_s$，故$t$唯一。

**QED**

# 用可乘泛函表示谱

>[!thm] 交换Banach代数中元素的谱
>设$a\in X$，则
>$$
>\sigma_X(a)=\{\varphi(a):\varphi\in\Delta(X)\}
>$$

^b120915

**Proof**

取$\varphi\in\Delta(X)$，令$\lambda=\varphi(a)$。则$\varphi(\lambda1-a)=\lambda-\varphi(a)=0$。可逆元不在$\ker\varphi$中，所以$\lambda1-a$不可逆，即$\lambda\in\sigma_X(a)$。

反过来，若$\lambda\in\sigma_X(a)$，则$\lambda1-a$不可逆。因为$X$交换，它生成的理想$(\lambda1-a)X$是真理想，否则存在$y\in X$使得$(\lambda1-a)y=1$，这就给出了逆。取包含该理想的极大理想$M$，由[[#^b120913|极大理想与可乘泛函的对应]]可写成$M=\ker\varphi$。由于$\lambda1-a\in M$，得到
$$
0=\varphi(\lambda1-a)=\lambda-\varphi(a)
$$
故$\lambda=\varphi(a)$。

**QED**

特别地，在$C[0,1]$中，可乘泛函恰为点值泛函。对$f\in C[0,1]$，上式即为$\sigma(f)=\{f(t):t\in[0,1]\}=f([0,1])$。
